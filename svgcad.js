
document.addEventListener('keydown', function(event) {
  if (event.code == 'Escape' && n_click===1) {
    svg.removeChild(element);
    n_click=0;
    element=null;
  }
  else if(event.keyCode === 13) { OK(); }
});


main = document.getElementById('main');
svg = document.getElementById('svg');
setBar = document.getElementById('setbar');
formToolbar = document.forms.toolbar;
buttonGridmark = formToolbar.elements.buttongridmark;
buttonBind = formToolbar.elements.buttonbind;
buttonFullscreen = formToolbar.elements.buttonfullscreen;
buttonInvers = formToolbar.elements.buttoninvers;
buttonSetbar = document.getElementById('buttonsetbar');
objGraphType = formToolbar.elements.graphtype;
bind = document.getElementById('bind');
cursore = document.getElementById('cursore');
cursoreStart =  document.getElementById('cursore_start');
coordM = document.getElementById('coord_mouse');
infoField = document.getElementById('info_field');
dataField = document.querySelector('input[name="data_field"]');
fileName = document.querySelector('input[name="file_name"]');
Layer = document.getElementById('layer_0');
widthStrokeSelect = document.querySelectorAll('input[name="widthstroke"]');
colorStrokeSelect = document.querySelectorAll('input[name="colorstroke"]');
stepCursoreSelect = document.querySelectorAll('input[name="stepcursore"]');
stepGridmarkSelect = document.querySelectorAll('input[name="stepgridmark"]');
scaleSelect = document.querySelectorAll('input[name="scaleselect"]');
layerSelect = document.querySelectorAll('input[name="layerselect"]');
layerVisibility = document.querySelectorAll('input[name="layervisibility"]'); 
Scale = +document.querySelector('input[name="scaleselect"]:checked').value;
widthStroke = Layer.getAttribute('stroke-width'); 
colorStroke = Layer.getAttribute('stroke'); 
stepCursore = +document.querySelector('input[name="stepcursore"]:checked').value;
stepGridmark = +document.querySelector('input[name="stepgridmark"]:checked').value;

arrPointsBind = [];
deltaBind = stepCursore;
accur = 3;


const touchDevice = 'ontouchstart' in window ||  navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
if(!touchDevice){  coordM.style.left = cursore.getBoundingClientRect().width/2+'px';  coordM.style.top = '10px'; 
cursoreStart.style.left = cursore.getBoundingClientRect().width/2+'px'; cursoreStart.style.top = cursore.getBoundingClientRect().height/2+'px'; 
cursoreStart.style.display = 'none'; 
cursore.style.background = 'none'; 
main.addEventListener('mousemove', cursoreMove);
svg.addEventListener('mousedown', function(){ main.removeEventListener('mousemove', cursoreMove); OK() });
 }


window.addEventListener('DOMContentLoaded', screenSize); 
window.addEventListener('resize', screenSize, false);
function screenSize(){
if((window.innerHeight/window.innerWidth)>1 ){ 
    windowHeight = window.innerHeight-(window.innerWidth/8).toFixed(3)+'px'; 
    buttonHeight = (window.innerWidth/16).toFixed(3)+'px'; buttonWidth = buttonHeight;
    main.style.width = '100%'; formToolbar.style.width = '100%';  setBar.style.left = 0;  }
  else{ 
    windowHeight= window.innerHeight+'px'; buttonHeight= (window.innerHeight/16).toFixed(3)+'px'; 
    buttonWidth = Math.floor(window.innerHeight/16)+'px'; 
    main.style.width = (window.innerWidth - window.innerHeight/8).toFixed(3)+'px';
    formToolbar.style.width = Math.floor(window.innerHeight/8)+'px';
    setBar.style.left = (window.innerHeight/8).toFixed(3)+'px';
  }
  main.style.height = windowHeight;
  formToolbar.style.height = windowHeight; 
  let button = formToolbar.querySelectorAll('label');
  for (let i = 0; i<button.length; i++) { 
    button[i].style.width = buttonWidth;
    button[i].style.height = buttonHeight;
  }
}
buttonSetbar.addEventListener('change', function () { 
if((window.innerHeight/window.innerWidth)>1 ){ 
  if(buttonSetbar.checked){setBar.style.top = -setBar.offsetHeight + 'px'; } 
  else{ setBar.style.top = 0;  } 
} else {
  if(buttonSetbar.checked){setBar.style.left = -(setBar.offsetWidth - (window.innerHeight/8).toFixed(3))+'px'; } 
  else{ setBar.style.left = (window.innerHeight/8).toFixed(3)+'px';  }
} });

//Полноэкранный режим          
buttonFullscreen.addEventListener('change', function () { if (document.fullscreenElement) { document.exitFullscreen(); } else { document.documentElement.requestFullscreen(); } });
document.addEventListener('fullscreenchange', function(){ if (document.fullscreenElement) {  buttonFullscreen.checked = true;  } else {  buttonFullscreen.checked = false; } });

//Создание инструментов внутри svg
window.addEventListener('DOMContentLoaded', startSvg); 
function startSvg() {
  
//Начальное маштабирование и позиционирование чертежа
  svg.setAttribute('transform', 'scale('+Scale+') translate('+dMoveX/Scale+','+dMoveY/Scale+')');
 addPointsBind()
//Выделение, снятие выделения объекта
svg.addEventListener('touchstart', function(event) {
    event.preventDefault();
    let  target = event.targetTouches[0].target;
    if ( target.tagName === 'path'  || target.tagName === 'ellipse' || target.tagName === 'text' ){
      if(Layer.id == target.parentElement.id){ if(!target.classList.contains('captured')){  target.classList.toggle('selected');  if(target.getAttribute('class')==''){ target.removeAttribute('class'); } } }
    }

   let listObj = svg.querySelectorAll('line, circle');
      for(let i=0; i<listObj.length; i++){
        if(Layer.id == listObj[i].parentElement.id){
          let xt=(event.touches[0].clientX - svgLeft)/Scale;  let yt=(event.touches[0].clientY - svgTop)/Scale;  
          if(listObj[i].tagName === 'line'){ 
           let x1 = +listObj[i].getAttribute('x1');  let y1 = +listObj[i].getAttribute('y1'); let x2 = +listObj[i].getAttribute('x2');  let y2 = +listObj[i].getAttribute('y2');
           let pl = perLine(x1,y1,x2,y2,xt,yt); let xi=+pl['xi']; let yi=+pl['yi']; let dl=+pl['dl'];    
           if(dl<1 && belongSegment(x1, y1, x2, y2, xi, yi) ){ if(!listObj[i].classList.contains('captured')){ listObj[i].classList.toggle('selected');  if( listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }  }  }
          }
          if(listObj[i].tagName === 'circle'){
            let cx = +listObj[i].getAttribute('cx');  let cy = +listObj[i].getAttribute('cy'); let r = +listObj[i].getAttribute('r'); 
            let rt = Math.sqrt((cx-xt)*(cx-xt)+(cy-yt)*(cy-yt))
            if(rt<r+1 && rt>r-1){  if(!listObj[i].classList.contains('captured')){ listObj[i].classList.toggle('selected');  if( listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }   }   }
          }
        } 
   
}
  });

  //Паттерн сетки
  rectgridmark = svg.querySelector('rect[fill="url(#gridmark)"]');
  if(!rectgridmark){ 
    let element = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    element.setAttribute('x', 0);  element.setAttribute('y', 0);
    element.setAttribute('width', '100%'); element.setAttribute('height', '100%');
    element.setAttribute('stroke', 'none'); element.setAttribute('fill', 'url(#gridmark)');
    element.style.display = 'none';
    svg.prepend(element);
  
  patterngridmark = '\n\
  <pattern id="gridmark" x="0" y="0" width="'+stepGridmark*10+'px" height="'+stepGridmark*10+'px" patternUnits="userSpaceOnUse" >\n\
      <rect x="0" y="0" width="'+stepGridmark*10+'px" height="'+stepGridmark*10+'px"  fill="url(#gridmarkmini)" stroke="rgb(160,160,160)" stroke-width="0.05"/>\n\
  </pattern>\n\
  <pattern id="gridmarkmini" x="0" y="0" width="'+stepGridmark+'px" height="'+stepGridmark+'px" patternUnits="userSpaceOnUse" >\n\
      <rect x="0" y="0" width="'+stepGridmark+'px" height="'+stepGridmark+'px"  fill="none" stroke="rgb(200,200,200)" stroke-width="0.05"/>\n\
  </pattern>\n\
  <pattern id="hatch1" class="hatch" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse" >\n\
      <line x1="0" y1="0" x2="5" y2="5"/>\n\
  </pattern>\n\
  <pattern id="hatch2" class="hatch" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse" >\n\
      <line x1="0" y1="0" x2="5" y2="5"/><line x1="0" y1="5" x2="5" y2="0"/>\n\
  </pattern>\n\
  <pattern id="hatch3" class="hatch" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse" >\n\
      <line x1="0" y1="0" x2="5" y2="5"/><line x1="0" y1="5" x2="5" y2="0"/>\n\
  </pattern>\n';
  
  defstag = svg.querySelector('defs');
  if(!defstag){ 
    let defstag = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defstag.innerHTML = patterngridmark;
    svg.prepend(defstag);
    defstag.before('\n');
    defstag.after('\n');
  }
  else{ defstag.innerHTML += patterngridmark; }
}
touchStart(event); addPointsBind();
};

//Обработчик кнопок 
buttonGridmark.addEventListener('change', function() {
   rectgridmark = svg.querySelector('rect[fill="url(#gridmark)"]');
   if (this.checked) {  rectgridmark.style.display=''; buttonGridmark.style.background = 'rgb(255,230,170)'; }
   else{ rectgridmark.style.display='none';  buttonGridmark.style.background = ''; }
});
for (let i = 0; i<widthStrokeSelect.length; i++) { widthStrokeSelect[i].addEventListener('change', function() { widthStroke = +widthStrokeSelect[i].value;  if(widthStrokeSelect[i].value=='bylayer'){ widthStroke=Layer.getAttribute('stroke-width'); } }); }
for (let i = 0; i<colorStrokeSelect.length; i++) { colorStrokeSelect[i].addEventListener('change', function() {  colorStroke = colorStrokeSelect[i].value;  if(colorStrokeSelect[i].value=='bylayer'){ colorStroke=Layer.getAttribute('stroke'); } }); }
for (let i = 0; i<stepCursoreSelect.length; i++) {  stepCursoreSelect[i].addEventListener('change', function() { stepCursore = +stepCursoreSelect[i].value;   deltaBind = stepCursore; }); }
for (let i = 0; i<stepGridmarkSelect.length; i++) { stepGridmarkSelect[i].addEventListener('change', function() { 
  stepGridmark = +stepGridmarkSelect[i].value;  
  rectgridmark = svg.getElementById('gridmark');
  rectgridmarkmini = svg.getElementById('gridmarkmini');
  rectgridmark.setAttribute('width', stepGridmark*10+'px'); rectgridmark.setAttribute('height', stepGridmark*10+'px');
  rectgridmark.firstElementChild.setAttribute('width', stepGridmark*10+'px'); rectgridmark.firstElementChild.setAttribute('height', stepGridmark*10+'px');
  rectgridmarkmini.setAttribute('width', stepGridmark+'px'); rectgridmarkmini.setAttribute('height', stepGridmark+'px');
  rectgridmarkmini.firstElementChild.setAttribute('width', stepGridmark+'px'); rectgridmarkmini.firstElementChild.setAttribute('height', stepGridmark+'px');
}); }
for (let i = 0; i<scaleSelect.length; i++) { scaleSelect[i].addEventListener('change', function() { 
  Scale = +scaleSelect[i].value; 
  svg.setAttribute('transform', 'scale('+Scale+') translate('+dMoveX/Scale+','+dMoveY/Scale+')'); 
}); }

//Преобразование цвета из формата RGB в Hex
function rgbToHex(rgb){
  let arr = rgb.slice(4,-1).split(',');
  let colorHex = '#';
  for (let i = 0; i<3; i++) { let hex = parseFloat(arr[i]).toString(16); if(hex.length == 1){  hex = "0" + hex; } colorHex += hex; }
  return colorHex ;
}
// Преобразование цвета из формата Hex в RGB
const hexToRgb = hex => {
    let [r, g, b] = hex.match(/\w\w/g).map(x => parseInt(x, 16));
    return 'rgb('+r+', '+g+', '+b+')'; 
};

//Настройки файла
function setFile(){
  alertBlock.style.display = 'block';  
  let styleSvg = svg.querySelector('style'); 
  let strStyleSvg, colorDimen, widthDimen, fontDimen, colorHatch, widthHatch;
  if(!styleSvg){ 
    styleSvg = document.createElement('style');
    strStyleSvg = '.dimenline{ stroke: rgb(100,100,100); stroke-width:0.1; fill: rgb(100,100,100); } \n .dimentext{ stroke: none; fill: rgb(100,100,100); font-size:1.5px; \n .hatch{ stroke: rgb(220,220,220); stroke-width:0.1; }  }' ;
    styleSvg.textContent = strStyleSvg;
    svg.prepend(styleSvg); styleSvg.before('\n'); styleSvg.after('\n');
  }
  else{
    strStyleSvg = styleSvg.textContent; 
    if(/\.dimenline\s*\{\s*[^}]*\}/.test(strStyleSvg)===false){ strStyleSvg += '\n .dimenline{ stroke: rgb(100,100,100); stroke-width:0.1; fill: rgb(100,100,100); }' };
    if(/\.dimentext\s*\{\s*[^}]*\}/.test(strStyleSvg)===false){ strStyleSvg += '\n .dimentext{ stroke: none; fill: rgb(100,100,100); font-size:1.5px; }' };
    if(/\.hatch\s*\{\s*[^}]*\}/.test(strStyleSvg)===false){ strStyleSvg += '\n .hatch{ stroke: rgb(220,220,220); stroke-width: 0.2; }' };
  } 
  
  colorDimen = strStyleSvg.match(/\.dimenline\s*\{\s*[^}]*stroke\:\s*([\w\d\(\)\,\s]+)\s*\;/); 
  widthDimen = strStyleSvg.match(/\.dimenline\s*\{\s*[^}]*stroke-width\:\s*([\d\.]+)\s*\;/); 
  fontDimen = strStyleSvg.match(/\.dimentext\s*\{\s*[^}]*font-size\:\s*([\d\.]+)\s*px\;/);
  colorHatch = strStyleSvg.match(/\.hatch\s*\{\s*[^}]*stroke\:\s*([\w\d\(\)\,\s]+)\s*\;/); 
  widthHatch = strStyleSvg.match(/\.hatch\s*\{\s*[^}]*stroke-width\:\s*([\d\.]+)\s*\;/); 
  
  alertContent.insertAdjacentHTML('beforeend',
    '<form name="formdata">\
      <label><span>Ширина листа</span><input type="number" value="'+parseFloat(svg.getAttribute('width'))+'"></label>\
      <label><span>Высота листа</span><input type="number" value="'+parseFloat(svg.getAttribute('height'))+'"></label>\
      <label><span>Цвет листа</span><input type="color" value="'+rgbToHex(svg.style.background)+'"></label>\
      <label><span>Цвет размерных линий</span><input type="color" value="'+rgbToHex(colorDimen[1])+'"></label>\
      <label><span>Толщина размерных линий</span><input type="number" value="'+widthDimen[1]+'"></label>\
      <label><span>Шрифт размерных линий</span><input type="number" value="'+fontDimen[1]+'"></label>\
      <label><span>Цвет линий штриховки</span><input type="color" value="'+rgbToHex(colorHatch[1])+'"></label>\
      <label><span>Толщина линий штриховки</span><input type="number" value="'+widthHatch[1]+'"></label>\
      <input type="button" value="Сохранить"></form>\
    '); 
    let formData = document.forms.formdata; 
    let formButton = formData.querySelector('input[type="button"]');
    formButton.addEventListener('click', function() {
      svg.setAttribute('width', formData.elements[0].value+'px');  svg.setAttribute('height', formData.elements[1].value+'px');  
      svg.setAttribute('viewBox', '0 0 '+formData.elements[0].value+' '+formData.elements[1].value); 
      svg.style.background = formData.elements[2].value; 
      strStyleSvg = strStyleSvg.replace(/(\.dimenline\s*\{\s*[^}]*stroke\:\s*)[\w\d\(\)\,\s]+(\s*\;)/, '$1'+hexToRgb(formData.elements[3].value)+'$2'); 
      strStyleSvg = strStyleSvg.replace(/(\.dimenline\s*\{\s*[^}]*fill\:\s*)[\w\d\(\)\,\s]+(\s*\;)/, '$1'+hexToRgb(formData.elements[3].value)+'$2'); 
      strStyleSvg = strStyleSvg.replace(/(\.dimenline\s*\{\s*[^}]*stroke-width\:\s*)[\d\.]+(\s*\;)/, '$1'+formData.elements[4].value+'$2'); 
      strStyleSvg = strStyleSvg.replace(/(\.dimentext\s*\{\s*[^}]*font-size\:\s*)[\d\.]+(\s*px\;)/, '$1'+formData.elements[5].value+'$2');
      strStyleSvg = strStyleSvg.replace(/(\.dimentext\s*\{\s*[^}]*fill\:\s*)[\w\d\(\)\,\s]+(\s*\;)/, '$1'+hexToRgb(formData.elements[3].value)+'$2'); 
      strStyleSvg = strStyleSvg.replace(/(\.hatch\s*\{\s*[^}]*stroke\:\s*)[\w\d\(\)\,\s]+(\s*\;)/, '$1'+hexToRgb(formData.elements[6].value)+'$2');
      strStyleSvg = strStyleSvg.replace(/(\.hatch\s*\{\s*[^}]*stroke-width\:\s*)[\d\.]+(\s*\;)/, '$1'+formData.elements[7].value+'$2'); 
      styleSvg.textContent = strStyleSvg;
      alertContent.innerHTML = ''; alertBlock.style.display = 'none'; 
    });
}

//Выбор слоя, создание нового слоя
function setLayer(elem){
  alertBlock.style.display = 'block';  
  alertContent.insertAdjacentHTML('beforeend',
    '<form name="formdata">\
      <label><span>Название слоя</span><input type="text"></label><label><span>Толщина линий</span><input type="text"></label>\
      <label><span>Цвет линий</span><input type="text"></label><label><span>Цвет заполнения</span><input type="text"></label>\
      <label><span>Размер шрифта</span><input type="text"></label>\
      <input type="button"></form>\
    ');   
    let formData = document.forms.formdata; 
    let formButton = formData.querySelector('input[type="button"]');
  if(elem.name==='createlayer'){ 
    formButton.value="Создать"; 
    formButton.onclick = function () {
      let nameLayer = 'layer_' + layerSelect.length; 
      let optionName = formData.elements[0].value; 
      //если имя слоя не введено присваивается системное имя
      if(!optionName){ optionName = nameLayer;  }
      //добавить пунк в список до кнопки
      let newListLayer =  '<div><label><input type="radio" name="layerselect" value="'+nameLayer+'" onchange="changeLayerSelect(this)" checked><span>'+optionName+'</span></label><input type="button" name="setlayer" onclick="setLayer(this)"><label><input type="checkbox" onchange="visLayer(this)" value="'+nameLayer+'" checked><span></span></label></div>';
      document.querySelector('input[name="createlayer"]').insertAdjacentHTML('beforebegin', newListLayer);
      //обновление списка слоев
      layerSelect = document.querySelectorAll('input[name="layerselect"]');
      //создание блока слоя
      let element = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      element.setAttribute('id', nameLayer);  element.setAttribute('stroke', colorStroke);  element.setAttribute('stroke-width', widthStroke); 
      element.setAttribute('fill', 'none'); element.setAttribute('stroke-linecap', 'round'); element.setAttribute('layername', optionName);
      element.append('\n');
      svg.append(element); svg.append('\n');
      Layer = document.getElementById(nameLayer); alertContent.innerHTML = ''; alertBlock.style.display = 'none'; 
    }
  }
  else if(elem.name==='setlayer'){
    formButton.value="Сохранить";
    let inputLayer = elem.parentElement.querySelector('input[name="layerselect"]'); 
    let objLayer = svg.getElementById(inputLayer.value);  

    formData.elements[0].value = objLayer.getAttribute('layername'); formData.elements[1].value = objLayer.getAttribute('stroke-width');
    formData.elements[2].value = objLayer.getAttribute('stroke'); formData.elements[3].value = objLayer.getAttribute('fill');
    formData.elements[4].value = objLayer.getAttribute('font-size');
    formButton.onclick = function () {

      inputLayer.nextElementSibling.innerText = formData.elements[0].value;
      objLayer.setAttribute('layername', formData.elements[0].value); objLayer.setAttribute('stroke-width', formData.elements[1].value); 
      objLayer.setAttribute('stroke', formData.elements[2].value); objLayer.setAttribute('fill', formData.elements[3].value);
      objLayer.setAttribute('font-size', formData.elements[4].value);

      for ( let elem of objLayer.querySelectorAll('*') ) { 
        if(elem.getAttribute('stroke-width')===formData.elements[1].value){ elem.removeAttribute('stroke-width'); }
        if(elem.getAttribute('stroke')===formData.elements[2].value){ elem.removeAttribute('stroke'); }
        if(elem.getAttribute('fill')===formData.elements[3].value){ elem.removeAttribute('fill'); }
        if(elem.getAttribute('font-size')===formData.elements[4].value){ elem.removeAttribute('font-size'); }
        if(elem.getAttribute('stroke-linecap')===objLayer.getAttribute('stroke-linecap')){ elem.removeAttribute('stroke-linecap'); }
        if(elem.getAttribute('class')==''){ elem.removeAttribute('class'); }
        if(elem.getAttribute('transform')==''){ elem.removeAttribute('transform'); }
      } 
     if(document.querySelector('input[name="widthstroke"]:checked').value=='bylayer'){ widthStroke = Layer.getAttribute('stroke-width'); }
  if(document.querySelector('input[name="colorstroke"]:checked').value=='bylayer'){ colorStroke = Layer.getAttribute('stroke'); } 
  alertContent.innerHTML = ''; alertBlock.style.display = 'none'; 
    }
  }
}
function changeLayerSelect(elem){
  Layer = document.getElementById(elem.value);
  if(document.querySelector('input[name="widthstroke"]:checked').value=='bylayer'){ widthStroke = Layer.getAttribute('stroke-width'); }
  if(document.querySelector('input[name="colorstroke"]:checked').value=='bylayer'){ colorStroke = Layer.getAttribute('stroke'); } 
}

function visLayer(elem){ 
  if (elem.checked){ document.getElementById(elem.value).style.display ='block'; }
  else{ document.getElementById(elem.value).style.display ='none'; }
}

//Свойства выделенных объектов
function properties(){
  listObj = svg.querySelectorAll('.selected');
    if(listObj.length>0){ 
      for(let i=0; i<listObj.length; i++){ 
        //listObj[i].classList.remove('selected'); listObj[i].classList.add('captured'); 
        //listObj[i].tagName
      }
      alertBlock.style.display = 'block';  
      alertContent.insertAdjacentHTML('beforeend',
    '<form name="formdata">\
      <label><span>Толщина линий</span><input type="text"></label>\
      <label><span>Цвет линий</span><input type="text"></label><label><span>Цвет заполнения</span><input type="text"></label>\
      <label style="height:auto;"><span style="margin:0 90px 0 0;">Вид заполнения</span>\
        <label><input type="radio" name="hatch" value="none" style="display:none;" checked><svg width="50" height="36" viewBox="0 0 12 9" preserveAspectRatio="xMidYMid meet"><text x="1.5" y="6.5" stroke="none" fill="rgb(70,70,70)" style="font-size:5px">Нет</text></svg></label>\
        <label><input type="radio" name="hatch" value="hatch1" style="display:none;"><svg width="50" height="36" viewBox="0 0 12 9" preserveAspectRatio="xMidYMid meet"><path stroke="rgb(70,70,70)" stroke-width="0.3" d="M0,0,12,0,12,9,0,9z M0,6,3,9 M0,2,7,9 M2,0,11,9 M6,0,12,6 M10,0,12,2" fill="none" /></svg></label>\
        <label><input type="radio" name="hatch" value="hatch2" style="display:none;"><svg width="50" height="36" viewBox="0 0 12 9" preserveAspectRatio="xMidYMid meet"><path stroke="rgb(70,70,70)" stroke-width="0.3" d="M0,0,12,0,12,9,0,9z M2,0,0,2 M6,0,0,6 M10,0,1,9 M12,2,5,9 M12,6,9,9 M0,6,3,9 M0,2,7,9 M2,0,11,9 M6,0,12,6 M10,0,12,2" fill="none"/></svg></label>\
      </label>\
      <input type="button" value="Сохранить"></form>\
    ');   
    let formData = document.forms.formdata; 
    let formButton = formData.querySelector('input[type="button"]');
    formButton.onclick = function () { 
      let sw = formData.elements[0].value; let sc = formData.elements[1].value; let fc = formData.elements[2].value; let fh = formData.querySelector('input[name="hatch"]:checked').value;
      let lsw = Layer.getAttribute('stroke-width'); let lsc = Layer.getAttribute('stroke'); let lfc = Layer.getAttribute('fill'); 
      for(let i=0; i<listObj.length; i++){ 
        if(lsw!==sw && sw!==''){ listObj[i].setAttribute('stroke-width', sw); } else if(lsw===sw){ listObj[i].removeAttribute('stroke-width'); }
        if(lsc!==sc && sc!=='' ){ listObj[i].setAttribute('stroke', sc); } else if(lsc===sc){ listObj[i].removeAttribute('stroke'); }
        if(listObj[i].tagName==='path' || listObj[i].tagName==='circle'){
          if(lfc!==fc && fc!==''){ listObj[i].setAttribute('fill', fc); } else if(lfc===fc){ listObj[i].removeAttribute('fill'); }
          if(fh!=='none'){ listObj[i].setAttribute( 'fill', 'url(#'+fh+')' ); } 
        }
        listObj[i].classList.remove('selected'); if( listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); } 
        //alert(Layer.getAttribute('stroke'))
      }
      alertContent.innerHTML = ''; alertBlock.style.display = 'none'; 
    }
    }
    else{ alert('Не выбран ни один объект'); }    
}

//Удаление выделенных объектов
function Delete() {
  let listDelete = svg.querySelectorAll('.selected'); 
  for (let elem of listDelete) { elem.remove(); } addPointsBind();
  buttonDelete.style.background = '';
};

let cloneElem;
//Снять выделение
function clearSelected() {
   n_click = 0; infoField.innerText =''; 
   if(element){ element.remove(); }
if(cloneElem){ cloneElem.remove(); }
   let listClearSelected = svg.querySelectorAll('.selected');
   if(listClearSelected){ for (let elem of listClearSelected) { 
  elem.classList.remove('selected'); 
  if(elem.getAttribute('class')==''){ elem.removeAttribute('class'); }
  if(elem.hasAttribute('transform')){ elem.removeAttribute('transform'); }   }  }

   let listClearCaptured = svg.querySelectorAll('.captured');
   if(listClearCaptured){ 
     for (let elem of listClearCaptured) { 
       if(graphType==='copyobj' ){ elem.remove(); }
       if(graphType==='displaceobj'){ }
       elem.classList.remove('captured'); 
       if(elem.getAttribute('class')==''){ elem.removeAttribute('class'); }
       if(elem.hasAttribute('transform')){ elem.removeAttribute('transform'); } 
     }  }
     
};

//Инверсия цвета
function Invers(button) {
  let listInvers = svg.querySelectorAll('line, circle, path'); let svgbg, elembg;
  if (button.checked){  svgbg='rgb(0,0,0)'; elembg='rgb(255,255,255)'; }
  else{ svgbg='rgb(255,255,255)'; elembg=colorStroke; }
   for (let elem of listInvers) { elem.setAttribute('stroke', elembg);  }
   svg.style.background=svgbg
 };

document.getElementById('setbar').addEventListener('touchmove', function(event){ event.preventDefault(); })
formToolbar.addEventListener('touchmove', function(event){ event.preventDefault(); })

main.addEventListener('touchstart', touchStart);
main.addEventListener('mouseover', touchStart);
function touchStart(event){
    event.preventDefault(); 
    let target = event.target;
    cursoreWidth = cursore.getBoundingClientRect().width;  cursoreHeight = cursore.getBoundingClientRect().height;
    cursoreStartLeft = cursoreStart.offsetLeft;  cursoreStartTop = cursoreStart.offsetTop;
    svgLeft = svg.getBoundingClientRect().left;  svgTop = svg.getBoundingClientRect().top; 
    mainLeft = main.getBoundingClientRect().left;  mainTop = main.getBoundingClientRect().top; 

    if(target.id === 'cursore'){ main.addEventListener('touchmove', cursoreMove); }
    else if(target.name === 'data_field'){ target.focus(); }
    else{
     if(event.touches.length===1){
        startX1 = event.touches[0].clientX;  startY1= event.touches[0].clientY;
        main.addEventListener('touchmove',  svgMove); 
        main.removeEventListener('touchmove', scaleMove);
     }
     else if(event.touches.length===2){
        let startX1 = event.touches[0].clientX;  startY1= event.touches[0].clientY;
        let startX2 = event.touches[1].clientX;  startY2 = event.touches[1].clientY;
        startL =((startX1-startX2)*(startX1-startX2)+(startY1-startY2)*(startY1-startY2)).toFixed(1);
        main.addEventListener('touchmove',  scaleMove);
        main.removeEventListener('touchmove', svgMove);
      }
    }
}
main.addEventListener('touchend', function(){
    main.removeEventListener('touchmove', cursoreMove);
    main.removeEventListener('touchmove', scaleMove);
    main.removeEventListener('touchmove', svgMove);
    main.removeEventListener('touchmove', touchStart);
});

//Перемещение чертежа
dMoveX = 0; dMoveY = 250;
function svgMove(event){
     let moveX1 = event.touches[0].clientX;  moveY1 = event.touches[0].clientY;
    dMoveX = dMoveX + moveX1 - startX1;
    dMoveY = dMoveY + moveY1 - startY1;
    startX1 = event.touches[0].clientX;  startY1= event.touches[0].clientY;
    svg.setAttribute('transform', 'scale('+Scale+') translate('+dMoveX/Scale+','+dMoveY/Scale+')');
    svgLeft = svg.getBoundingClientRect().left; 
    svgTop = svg.getBoundingClientRect().top; 
    mouse_x = (cursoreLeft - svgLeft + mainLeft + cursoreStartLeft)/Scale;
    mouse_y = (cursoreTop - svgTop + mainTop + cursoreStartTop)/Scale;
    movePoint(); 
}

//Масштабирование чертежа
main.addEventListener('wheel', function(){
  event.preventDefault(); 
  let delta = event.deltaY || event.detail || event.wheelDelta;
  Scale = Scale + stepScale; 
  svg.setAttribute('transform', 'scale('+Scale+') translate('+dMoveX/Scale+','+dMoveY/Scale+')');
});
tm = 1;
function scaleMove(){
  if(tm==1){
    tm=0;
    svgWidth= svg.getBoundingClientRect().width; 
    if(svgWidth > 500)  { 
      let moveX1 = event.touches[0].clientX;  moveY1 = event.touches[0].clientY;
       let moveX2 = event.touches[1].clientX;  moveY2 = event.touches[1].clientY;
       moveL =+((moveX1-moveX2)*(moveX1-moveX2)+(moveY1-moveY2)*(moveY1-moveY2)).toFixed(0);
      
      if(Scale<1.5){ stepScale = 0.1; } 
       else  if(Scale>=1.5 && Scale<3) { stepScale = 0.2; }  
       else  if(Scale>=3 && Scale<5) { stepScale = 0.3; } 
      else  if(Scale>=5 && Scale<10) { stepScale = 0.4; }
      else  if(Scale>=10 && Scale<15) { stepScale = 0.5; }   
      else  if(Scale>=15 && Scale<30) { stepScale = 0.6; }
      else  if(Scale>=30 && Scale<50) { stepScale = 0.7; }
      else{ stepScale=0.8; }

      if(moveL>startL){ Scale = Scale + stepScale; } else{ Scale = Scale - stepScale; }
    } else{  Scale = +Scale+0.01; } 

      svg.setAttribute('transform', 'scale('+Scale+') translate('+dMoveX/Scale+','+dMoveY/Scale+')');
     infoField.innerText = Scale.toFixed(2)+' ';
       let s; let sf=+Scale.toFixed(0);
      if(sf<5){s=0} else if(sf>=5&&sf<8){s=1} else if(sf>=8&&sf<12){s=2} else if(sf>=12&&sf<20){s=3} else if(sf>=20&&sf<30){s=4} else if(sf>=30&&sf<40){s=5} else if(sf>=40&&sf<50){s=6} else if(sf>=50){s=7}  else {s=0}
      scaleSelect[s].checked = true;
     startX1 = event.touches[0].clientX;  startY1= event.touches[0].clientY;
     startX2 = event.touches[1].clientX;  startY2 = event.touches[1].clientY;
     startL =+((startX1-startX2)*(startX1-startX2)+(startY1-startY2)*(startY1-startY2)).toFixed(0);
     setTimeout(function(){ tm = 1; }, 200);

    svgLeft = svg.getBoundingClientRect().left; 
    svgTop = svg.getBoundingClientRect().top; 

    mouse_x = (cursoreLeft - svgLeft + mainLeft + cursoreStartLeft)/Scale;
    mouse_y = (cursoreTop - svgTop + mainTop + cursoreStartTop)/Scale;
   // movePoint(); 

  }
} 

//Перезапись массива точек привязки
function addPointsBind(){
  let listObj = svg.querySelectorAll('*'); arrPointsBind=[];
  for(i=0; i<listObj.length; i++){
    let objTagName = listObj[i].tagName;
    switch (objTagName) {
      case 'line': arrPointsBind.push(listObj[i].getAttribute('x1'), listObj[i].getAttribute('y1'), listObj[i].getAttribute('x2'), listObj[i].getAttribute('y2')); break;
      case 'circle': arrPointsBind.push(listObj[i].getAttribute('cx'), listObj[i].getAttribute('cy')); break;
      case 'path': 
        if(listObj[i].getAttribute('class') !== 'dimenline'||listObj[i].getAttribute('class') !== 'chipdip'){
               let  d = listObj[i].getAttribute('d');  
               let regArc = /A\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*[01]\s*[,\s+]\s*[01]/g;
               let dr1 = d.replace(regArc, ''); 
               let dr2 = dr1.match(/-?\d+(\.\d+)?/g);
               dr2.forEach( function(item) {  arrPointsBind.push(item); }); }
               break;
    }
  } //alert(arrPointsBind.join(', '))
}

  
//Функция курсора
function cursoreMove(event) {
    clientX = event.clientX || event.touches[0].clientX;
    clientY = event.clientY || event.touches[0].clientY;
 
    mouse_x = (clientX - svgLeft  + cursoreStartLeft - cursoreWidth*0.5)/Scale;
    mouse_y = (clientY - svgTop  + cursoreStartTop - cursoreHeight*0.5)/Scale;
     
    mouse_x = Math.round(mouse_x/stepCursore)*stepCursore; 
    cursoreLeft =  (svgLeft - mainLeft - cursoreStartLeft + mouse_x*Scale).toFixed(0); 
    cursore.style.left = cursoreLeft + 'px'; 
  
    mouse_y = Math.round(mouse_y/stepCursore)*stepCursore; 
    cursoreTop =  (svgTop - mainTop - cursoreStartTop + mouse_y*Scale).toFixed(0); 
    cursore.style.top = cursoreTop + 'px'; 
    movePoint();
}

//ДИНАМИЧЕСКАЯ ЧАСТЬ ФУНКЦИЙ
dataField.addEventListener('input', movePoint);

function movePoint(){
  //Точки привязки
  bind.style.display ='none'; 
  if (buttonBind.checked) {
    for(i=0; i<arrPointsBind.length-1; i=i+2){
       bind_x = +arrPointsBind[i];  bind_y = +arrPointsBind[i+1];
    
       if(mouse_x<(bind_x+deltaBind) && mouse_x>(bind_x-deltaBind) && mouse_y<(bind_y+deltaBind) && mouse_y>(bind_y-deltaBind)){
          bind.style.display ='';
          bind.style.left = bind_x*Scale + svgLeft - mainLeft - bind.offsetWidth*0.5 + 'px';
          bind.style.top = bind_y*Scale + svgTop - mainTop - bind.offsetWidth*0.5 + 'px';
        
          mouse_x = bind_x;
          mouse_y = bind_y;
       }
    }
  }
    coordM.innerText = 'x:'+mouse_x.toFixed(3)+' y:'+mouse_y.toFixed(3);
  
    if(graphType==='line'){
       element.setAttribute('x2', mouse_x);
       element.setAttribute('y2', mouse_y);
       let x21 = mouse_x-X1;  let y21= mouse_y-Y1; let ls = Math.sqrt(x21*x21+y21*y21);  let deg= 180*Math.atan(y21/x21)/Math.PI;
       if(X1==mouse_x){  infoField.innerText = 'L: ' +ls.toFixed(accur)+ ' верт.';  }
       else if(Y1==mouse_y){ infoField.innerText = 'L: '+ls.toFixed(accur)+ ' гориз.';  }
       else{ infoField.innerText   = 'L: '+ls.toFixed(accur)+', угол: '+deg.toFixed(accur)+'°' ;  }
    }
    else if(graphType==='circle'){ 
       r = Math.sqrt((X1-mouse_x)*(X1-mouse_x)+(Y1-mouse_y)*(Y1-mouse_y));
       element.setAttribute('r', r.toFixed(accur));
       infoField.innerText = r.toFixed(accur);
    }
    else if(graphType==='ellipse'){
       if(n_click===1){ let rx= Math.abs(mouse_x-X1);   element.setAttribute('rx', rx.toFixed(accur));  infoField.innerText = rx.toFixed(1); }
       if(n_click===2){ let ry= Math.abs(mouse_y-Y1);  element.setAttribute('ry', ry.toFixed(accur));  infoField.innerText = ry.toFixed(1); }
    }
    else if(graphType==='arc'){
       if(n_click===1){ let attd ='M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+' A1000,1000 0 0 1 '+mouse_x.toFixed(accur)+','+mouse_y.toFixed(accur); 
          element.setAttribute('d', attd); }
       else if(n_click===2){ 
          valFindArc = findCircle(X1, Y1, X2, Y2, mouse_x, mouse_y);  
          rd = valFindArc['r']; h = valFindArc['h']; k = valFindArc['k'];
        
          valPositionMouse  = positionPoint(X1, Y1, X2, Y2, mouse_x, mouse_y);  
          valPositionCenter = positionPoint(X1, Y1, X2, Y2, h, k);  
       
         if(valPositionMouse == valPositionCenter ) { largeArcFlag = 1; }
        else{ largeArcFlag = 0;}
        if(valPositionMouse ==='left'){     sweepFlag = 1; } 
        else { sweepFlag = 0; }

        let attd ='M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+' A'+rd.toFixed(accur)+','+rd.toFixed(accur)+' 0 '+largeArcFlag+' '+sweepFlag+' '+X2.toFixed(accur)+','+Y2.toFixed(accur); 
        element.setAttribute('d', attd); 
        infoField.innerText = 'R=' + rd.toFixed(1)
      }
    }
    else if(graphType==='rect' || graphType==='rectselect'){
      attd ='M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+' '+X1.toFixed(accur)+','+mouse_y.toFixed(accur)+' '+mouse_x.toFixed(accur)+','+mouse_y.toFixed(accur)+' '+mouse_x.toFixed(accur)+','+Y1.toFixed(accur)+'z'; 
      element.setAttribute('d', attd); 
    }
    
    //Размерная линия
    else if(graphType==='dimenline'){
      let ba=0.2; let la=2;
      if(n_click===1){ 
        let x21=mouse_x-X1; let y21=mouse_y-Y1;
        let ls =Math.sqrt(x21*x21+y21*y21);
        let deg= 180*Math.atan(y21/x21)/Math.PI;
        let kx=ba*y21/ls;  let ky = ba*x21/ls;
        let kr=la/ls;
        let ka = (la+3)/ls;
        if(ls>(2*la+1)){   
          attd ='M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+' '+mouse_x.toFixed(accur)+','+mouse_y.toFixed(accur)+','+
          'M'+mouse_x.toFixed(accur)+','+mouse_y.toFixed(accur)+', '+(mouse_x-kx-x21*kr).toFixed(accur)+','+(mouse_y+ky-y21*kr).toFixed(accur)+', '+(mouse_x+kx-x21*kr).toFixed(accur)+','+(mouse_y-ky-y21*kr).toFixed(accur)+'Z '+
          'M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+', '+(X1-kx+x21*kr).toFixed(accur)+','+(Y1+ky+y21*kr).toFixed(accur)+','+(X1+kx+x21*kr).toFixed(accur)+','+(Y1-ky+y21*kr).toFixed(accur)+'Z' ; 
        }
        else{
          attd ='M'+(X1-x21*ka).toFixed(accur)+','+(Y1-y21*ka).toFixed(accur)+' '+(mouse_x+x21*ka).toFixed(accur)+','+(mouse_y+y21*ka).toFixed(accur)+','+
          'M'+mouse_x.toFixed(accur)+','+mouse_y.toFixed(accur)+', '+(mouse_x-kx+x21*kr).toFixed(accur)+','+(mouse_y+ky+y21*kr).toFixed(accur)+', '+(mouse_x+kx+x21*kr).toFixed(accur)+','+(mouse_y-ky+y21*kr).toFixed(accur)+'Z '+
          'M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+', '+(X1-kx-x21*kr).toFixed(accur)+','+(Y1+ky-y21*kr).toFixed(accur)+','+(X1+kx-x21*kr).toFixed(accur)+','+(Y1-ky-y21*kr).toFixed(accur)+'Z' ; 
        }
      element.setAttribute('d', attd); 
      }
      if(n_click===2){ 
        let x21=X2-X1; let y21=Y2-Y1;
        let ls =Math.sqrt(x21*x21+y21*y21);
        let deg= 180*Math.atan(y21/x21)/Math.PI;
        let kx=ba*y21/ls;  let ky = ba*x21/ls;
        let kr=la/ls;
        let ka = (la+3)/ls;
        let ld = (y21*mouse_x - x21*mouse_y + X2*Y1 - X1*Y2)/ls;
        let lk;
        if(ld<0){ lk=-1; } else{ lk=1; }
        let kdx=x21*ld/ls; let kdy=y21*ld/ls;
        let kdx1=x21*(ld+lk)/ls; let kdy1=y21*(ld+lk)/ls;
        infoField.innerText = textelem.getComputedTextLength().toFixed(1);
        attd ='M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+' '+(X1+kdy1).toFixed(accur)+','+(Y1-kdx1).toFixed(accur)+','+
          'M'+X2.toFixed(accur)+','+Y2.toFixed(accur)+' '+(X2+kdy1).toFixed(accur)+','+(Y2-kdx1).toFixed(accur);
        if(ls>(2*la+1)){
           attd = attd + 'M'+(X1+kdy).toFixed(accur)+','+(Y1-kdx).toFixed(accur)+' '+(X2+kdy).toFixed(accur)+','+(Y2-kdx).toFixed(accur)+','+
          'M'+(X2+kdy).toFixed(accur)+','+(Y2-kdx).toFixed(accur)+', '+(X2-kx-x21*kr+kdy).toFixed(accur)+','+(Y2+ky-y21*kr-kdx).toFixed(accur)+', '+(X2+kx-x21*kr+kdy).toFixed(accur)+','+(Y2-ky-y21*kr-kdx).toFixed(accur)+'Z '+
          'M'+(X1+kdy).toFixed(accur)+','+(Y1-kdx).toFixed(accur)+', '+(X1-kx+x21*kr+kdy).toFixed(accur)+','+(Y1+ky+y21*kr-kdx).toFixed(accur)+','+(X1+kx+x21*kr+kdy).toFixed(accur)+','+(Y1-ky+y21*kr-kdx).toFixed(accur)+'Z'; 
        }
        else{ 
          attd =attd + 'M'+(X1+kdy-x21*ka).toFixed(accur)+','+(Y1-kdx-y21*ka).toFixed(accur)+' '+(X2+kdy+x21*ka).toFixed(accur)+','+(Y2-kdx+y21*ka).toFixed(accur)+','+
          'M'+(X2+kdy).toFixed(accur)+','+(Y2-kdx).toFixed(accur)+', '+(X2-kx+x21*kr+kdy).toFixed(accur)+','+(Y2+ky+y21*kr-kdx).toFixed(accur)+', '+(X2+kx+x21*kr+kdy).toFixed(accur)+','+(Y2-ky+y21*kr-kdx).toFixed(accur)+'Z '+
          'M'+(X1+kdy).toFixed(accur)+','+(Y1-kdx).toFixed(accur)+', '+(X1-kx-x21*kr+kdy).toFixed(accur)+','+(Y1+ky-y21*kr-kdx).toFixed(accur)+','+(X1+kx-x21*kr+kdy).toFixed(accur)+','+(Y1-ky-y21*kr-kdx).toFixed(accur)+'Z'; 
        }
        //Вывод размера
        textelem.textContent = Math.abs(ls).toFixed(2);
        let textLength = textelem.getComputedTextLength();
 
        //Проверка ставить ли полку выноску по углу наклона размерной линии
        //при углах от 60 до 90 ставиться всегда
        if(deg>=60 && deg<90){ 
          //Определение положения полки выноски   
          if(kdy>0){ dpsx=3; dpsy=-2; dpex=textLength+3; dpbX =3; }
          else{  dpsx=-3; dpsy=2; dpex=-textLength-3;  dpbX =-textLength-3;   }
  
          attd = attd + 'M'+(X1+kdy+x21/2).toFixed(accur)+','+(Y1-kdx+y21/2).toFixed(accur)+' '+(X1+kdy+x21/2+dpsx).toFixed(accur)+','+(Y1-kdx+y21/2+dpsy).toFixed(accur)+
          'M'+(X1+kdy+x21/2+dpsx).toFixed(accur)+','+(Y1-kdx+y21/2+dpsy).toFixed(accur)+' '+(X1+kdy+x21/2+dpex).toFixed(accur)+','+(Y1-kdx+y21/2+dpsy).toFixed(accur); 
          deg=0; pbX=X1+kdy+x21/2+dpbX;  pbY = Y1-kdx+y21/2+dpsy-0.5;
        } 
       
        //при остальных углах
        else{
          //если размерная линия меньше стрелок, то стрелки снаружи
          if(ls<(2*la+ 1)){ 
            //при этом если размерная линия меньше текста, то текст на полке    
            if(ls<textLength){ fd(); }
            //и если размерная линия больше текста, то текст вдоль линии
            else{  fg();  }
          } 

          //если размерная линия больше стрелок, то стрелки внутри 
          else{
            //при этом если размерная линия меньше текста плюс длина стрелок, то текст на полке
            if(ls<2*la+textLength){ fd(); }
            else{ fg(); }
          }
          //функции пределения положения полки выноски   
          function fd(){
              if(deg>0 && deg<60 || deg==0 ){ 
                if(kdx>0){ dpsx=3; dpsy=-4; dpex=textLength+ 3;  dpbX =3;  }
                else{  dpsx=-3; dpsy=6; dpex=-textLength-3;  dpbX =-textLength-3;  }
              }
              if(deg<0 && deg>=-90 || deg==90 ){ 
                if(kdy>0){  dpsx=4; dpsy=6; dpex=textLength+4;  dpbX =4; }
                else{ dpsx=-3; dpsy=-3; dpex=-textLength-3;  dpbX =-textLength-3; }
              }
              attd = attd + 'M'+(X1+kdy+x21/2).toFixed(accur)+','+(Y1-kdx+y21/2).toFixed(accur)+' '+(X1+kdy+x21/2+dpsx).toFixed(accur)+','+(Y1-kdx+y21/2+dpsy).toFixed(accur)+
              'M'+(X1+kdy+x21/2+dpsx).toFixed(accur)+','+(Y1-kdx+y21/2+dpsy).toFixed(accur)+' '+(X1+kdy+x21/2+dpex).toFixed(accur)+','+(Y1-kdx+y21/2+dpsy).toFixed(accur); 
              deg=0; pbX=X1+kdy+x21/2+dpbX;  pbY = Y1-kdx+y21/2+dpsy-0.5;
          }
          function fg(){
              if(x21>=0){ if(deg==90){ deg=-90; ls=-ls;  } } else{ ls = -ls; }
              pbX=X1+kdy+(ls-textLength)/2; 
              pbY = Y1-kdx-0.5;
         }
        }
        element.setAttribute('d', attd); 
        textelem.setAttribute('x', pbX.toFixed(accur));  textelem.setAttribute('y', pbY.toFixed(accur)); textelem.setAttribute('transform', 'rotate('+deg+', '+(X1+kdy).toFixed(accur)+', '+(Y1-kdx).toFixed(accur)+')'); 
      }
    }

    //Перемещение объектов
    else if(graphType==='displaceobj'  || graphType==='copyobj'){
      if(n_click===2){ 
        let x21=mouse_x-X2; let y21=mouse_y-Y2;
        for(let i=0; i<listObj.length; i++){  listObj[i].setAttribute('transform', 'translate('+x21+','+y21+')');  }
      }
    }
    //Резистор, диод, конденсатор
    else if(graphType==='resistor'){
      let x21=mouse_x-X1; let y21=mouse_y-Y1;
      let ls =Math.sqrt(x21*x21+y21*y21);
      let deg= 180*Math.atan(y21/x21)/Math.PI;

      let text, dr, lr, kx, ky, kr, add1, add2;
      let dataFieldText =  dataField.value;
      let type = 'r'; 
       if(dataFieldText!==''){
        dataFieldText = dataFieldText.trim().replace(/\s+/g, ' ');
        if(dataFieldText.includes(';')){
          dataFieldText = dataFieldText.split(';')
          type = dataFieldText[0].toLowerCase();  text = dataFieldText[1];
          if(type=='d' || type=='c'  ){ type = type;  } else{ type = 'r'; }
         } 
        else{ type = 'r'; text= dataFieldText; }
      }
       
      switch (type){
        case 'r':  dr=1;  lr=6;  kx=dr*y21/ls;  ky = dr*x21/ls;   kr=(ls-lr)*0.5/ls;  add1 = ', '; add2= 'Z' ;  break;
        case 'd':
          dr=1;  lr=2;  kx=dr*y21/ls;   ky = dr*x21/ls;   kr=(ls-lr)*0.5/ls;
          add1 = ', M'; add2=   ', '+(mouse_x-x21*kr).toFixed(accur)+','+(mouse_y-y21*kr).toFixed(accur)+'Z'; break;
        case 'c':  dr=1;  lr=0.6;  kx=dr*y21/ls;   ky = dr*x21/ls;   kr=(ls-lr)*0.5/ls; add1 = ', M'; add2 = ''; break;
      }
      attd ='M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+','+(X1+x21*kr).toFixed(accur)+','+(Y1+y21*kr).toFixed(accur)+
        'M'+mouse_x.toFixed(accur)+','+mouse_y.toFixed(accur)+','+(mouse_x-x21*kr).toFixed(accur)+','+(mouse_y-y21*kr).toFixed(accur)+
        'M'+(mouse_x+kx-x21*kr).toFixed(accur)+','+(mouse_y-ky-y21*kr).toFixed(accur)+','+(mouse_x-kx-x21*kr).toFixed(accur)+','+(mouse_y+ky-y21*kr).toFixed(accur)+
        add1 +(X1-kx+x21*kr).toFixed(accur)+','+(Y1+ky+y21*kr).toFixed(accur)+','+(X1+kx+x21*kr).toFixed(accur)+','+(Y1-ky+y21*kr).toFixed(accur)+add2;
     
      element.setAttribute('d', attd); 
     
    if(text){
      textelem.textContent = text;
      if(mouse_x>=X1){ 
         pbX=X1+ls/2-textelem.getComputedTextLength()/2; 
         if(deg==90){ deg=-90; pbX=X1-ls/2-textelem.getComputedTextLength()/2;   }
       } 
      else{ pbX=X1-ls/2-textelem.getComputedTextLength()/2; 
            }
        textelem.setAttribute('x', pbX.toFixed(1));  textelem.setAttribute('y', Y1-1.8);  textelem.setAttribute('transform', 'rotate('+deg.toFixed(1)+', '+X1+', '+Y1+')'); 
      } else{ textelem.textContent = ''; }
    }
  

   else if(graphType==='chipdip'){
      
      typechip = 'dip8';
      let dataFieldText =  dataField.value;
       if(dataFieldText!==''){
         dataFieldText = dataFieldText.replaceAll(' ', '').split(';')
         typechip = dataFieldText[0].toLowerCase();  textchip = dataFieldText[1]; 
      }
      switch (typechip) {
        case 'dip4': lchip=4.34; bchip=7.62;  dlchip=0.9; nchip=2; break;
        case 'dip6': lchip=7.2; bchip=7.62;  dlchip=1.1; nchip=3; break;
        case 'dip8': lchip=9.4; bchip=7.62;  dlchip=0.9; nchip=4; break;
        case 'dip14': lchip=19.56; bchip=7.62;  dlchip=2.4; nchip=7; break;
        case 'dip16': lchip=19.56; bchip=7.62;  dlchip=1.27; nchip=8; break;
        case 'dip18': lchip=22.05; bchip=7.62;  dlchip=1.27; nchip=9; break;
        case 'dip20': lchip=24.64; bchip=7.62;  dlchip=1.27; nchip=10; break;
        case 'dip22': lchip=27.56; bchip=7.62;  dlchip=1.27; nchip=11; break;
        case 'dip22-2': lchip=27.56; bchip=10.16;  dlchip=1.27; nchip=11; break;
        case 'dip24': lchip=30.20; bchip=7.62;  dlchip=1.27; nchip=12; break;
        case 'dip24-2': lchip=30.20; bchip=10.16; dlchip=1.27; nchip=12; break;
        case 'dip24-3': lchip=30.20; bchip=15.24; dlchip=1.27; nchip=12; break;
        case 'dip28': lchip=35.73; bchip=7.62; dlchip=1.58; nchip=14; break;
        case 'dip28-3': lchip=35.73; bchip=15.24; dlchip=1.58; nchip=14; break;
        case 'dip32-3': lchip=40.44; bchip=15.24; dlchip=1.27; nchip=16; break;
        case 'dip36-3': lchip=47.25; bchip=15.24; dlchip=2.2; nchip=18; break;
        case 'dip40-3': lchip=52.40; bchip=15.24; dlchip=2.29; nchip=20; break;
        case 'dip42-3': lchip=52.40; bchip=15.24; dlchip=1.27; nchip=21; break;
        case 'dip48-3': lchip=60.25; bchip=15.24; dlchip=1.27; nchip=21; break;
      }
      let x21=mouse_x-X1; let y21=mouse_y-Y1;
      let ls =Math.sqrt(x21*x21+y21*y21);
      let deg= 180*Math.atan(y21/x21)/Math.PI+90;
      
      let kx=y21/ls;  let ky = x21/ls;
      let sx1 = X1+x21*0.66/ls; let sy1 = Y1+y21*0.66/ls;
      let sx2 = X1+x21*bchip/ls; let sy2 = Y1+y21*bchip/ls;
      let sx3 = X1+x21*(bchip-0.66)/ls; let sy3 = Y1+y21*(bchip-0.66)/ls;

      attd = 'M'+(sx3+kx*dlchip).toFixed(accur)+','+(sy3-ky*dlchip).toFixed(accur)+' '+(sx3-kx*(lchip-dlchip)).toFixed(accur)+','+(sy3+ky*(lchip-dlchip)).toFixed(accur)+
      ', '+(sx1-kx*(lchip-dlchip)).toFixed(accur)+','+(sy1+ky*(lchip-dlchip)).toFixed(accur)+','+(sx1+kx*dlchip).toFixed(accur)+','+(sy1-ky*dlchip).toFixed(accur)+'Z'+
      'M'+(X1+x21*1.7/ls).toFixed(accur)+','+(Y1+y21*1.7/ls).toFixed(accur)+'A0.5,0.5 0 1 0 '  +(X1+x21*1.8/ls).toFixed(accur)+','+(Y1+y21*1.8/ls).toFixed(accur) ; 

      arrpadschip=[];
      for(i=0; i<nchip; i++){
        attd += 'M'+(X1-kx*i*2.54).toFixed(accur)+','+(Y1+ky*i*2.54).toFixed(accur)+' '+(sx1-kx*i*2.54).toFixed(accur)+','+(sy1+ky*i*2.54).toFixed(accur)+
                 'M'+(sx2-kx*i*2.54).toFixed(accur)+','+(sy2+ky*i*2.54).toFixed(accur)+' '+(sx3-kx*i*2.54).toFixed(accur)+','+(sy3+ky*i*2.54).toFixed(accur) 
        arrpadschip.push( (X1-kx*i*2.54).toFixed(accur), (Y1+ky*i*2.54).toFixed(accur), (sx2-kx*i*2.54).toFixed(accur), (sy2+ky*i*2.54).toFixed(accur)  )  
      }
      element.setAttribute('d', attd); 
      if(textchip){
        textelem.textContent = textchip;  if(mouse_x<X1){  deg=deg-180;  }
        textelem.setAttribute('x', X1.toFixed(accur));  textelem.setAttribute('y', (Y1-3).toFixed(accur));  textelem.setAttribute('transform', 'rotate('+deg.toFixed(1)+', '+X1.toFixed(accur)+', '+Y1.toFixed(accur)+')'); 
      } else{ textelem.textContent = ''; }
    }

    else if(graphType==='parline' || graphType==='perline' ){
      if(n_click===1){
        let x1 = +cloneElem.getAttribute('x1');  let y1 = +cloneElem.getAttribute('y1');  let x2 = +cloneElem.getAttribute('x2'); let y2 = +cloneElem.getAttribute('y2');
        let pl = perLine(x1, y1, x2, y2, mouse_x, mouse_y);  let dx = +pl['dx']; let dy = +pl['dy']; 
        let x3 = +capLine.getAttribute('x1');  let y3 = +capLine.getAttribute('y1');  let x4 = +capLine.getAttribute('x2'); let y4 = +capLine.getAttribute('y2');
        let pl2 = perLine(x3, y3, x4, y4, mouse_x, mouse_y);  let dl = +pl2['dl'];  

        if(graphType==='parline' ){    cloneElem.setAttribute('transform', 'translate('+dx+','+dy+')'); }
        if(graphType==='perline' ){    cloneElem.setAttribute('transform', 'translate('+(mouse_x-X1)+','+(mouse_y-Y1)+')'); }
        infoField.innerText = dl.toFixed(accur);
      } 
    }

};

//СТАТИЧЕСКАЯ ЧАСТЬ ФУНКЦИЙ
n_click=0;

function OK(ok) {
    ok.style.background = 'rgb(30,200,30)';
  
    graphType = objGraphType.value; 

    if(n_click===0){ X1 = mouse_x;  Y1 = mouse_y; }
    if(n_click===1){ X2 = mouse_x;  Y2 = mouse_y; } 
    if(n_click===2){ X3 = mouse_x;  Y3 = mouse_y; } 

    if(graphType==='line'){
        if(n_click===0){ 
          createElementSvg('line',['x1',X1.toFixed(accur),'y1',Y1.toFixed(accur),'x2',X1.toFixed(accur),'y2',Y1.toFixed(accur),'stroke',colorStroke,'stroke-width',widthStroke,'stroke-linecap','round']); 
          n_click=1; infoField.innerText = 'Конечная точка';  } 
        else{ element.setAttribute('x2', X2.toFixed(accur)); element.setAttribute('y2', Y2.toFixed(accur));  element=null; n_click=0; infoField.innerText = 'Начальная точка'; 
        }
  }

  //Окружность
  else if(graphType==='circle'){
    if(n_click===0){ 
      infoField.innerText ='Радиус'; dataField.style.display = 'block'; n_click=1;
      createElementSvg('circle',['cx',X1.toFixed(accur),'cy',Y1.toFixed(accur),'stroke',colorStroke,'stroke-width',widthStroke,'fill','none']);  }
    else{ 
      let rv =  +dataField.value;
      if(rv!=''){ r=rv; }
      if(Number.isFinite(r)){
        element.setAttribute('r', r.toFixed(accur));  element=null; n_click=0;  infoField.innerText = 'Центр окружности'; dataField.style.display = 'none'; } 
      else{ alert('Радиус только числа');  dataField.focus();   }
    }
  }

  //Эллипс
  else if(graphType==='ellipse'){
    if(n_click===0){ createElementSvg('ellipse',['cx',X1.toFixed(accur),'cy',Y1.toFixed(accur),'stroke',colorStroke,'stroke-width',widthStroke,'fill','none']); 
         n_click=1;   infoField.innerText ='Радиус по X'; }
    else if(n_click===1){ let rx= Math.abs(X2-X1);   element.setAttribute('rx', rx.toFixed(accur)); 
        n_click=2; infoField.innerText ='Радиус по Y'; }
    else{ let ry= Math.abs(Y3-Y1); element.setAttribute('ry', ry.toFixed(accur)); 
        element=null; n_click=0; infoField.innerText ='Центр эллипса';  }
  }

  //Дуга окружности
  else if(graphType==='arc'){
    if(n_click===0){ 
      infoField.innerText ='Конечная точка';  
      createElementSvg('path',['stroke',colorStroke,'stroke-width',widthStroke,'fill','none','stroke-linecap','round']); n_click=1; }
    else if(n_click===1){ infoField.innerText ='Точка дуги'; n_click=2; dataField.style.display = 'block';  }
    else{ 
     
      let listObj = svg.querySelector('.selected');
      //если выбран объект касания расчитываем радиус
      if(listObj){ 
        if(listObj.tagName==='path'){ 
        let  d = listObj.getAttribute('d');  
        let regArc = /A\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*[01]\s*[,\s+]\s*[01]/g;
        let dr1 = d.match(regArc); let dr12 = dr1[0].match(/-?\d+(\.\d+)?/g);
        let dr2 = d.replace(regArc, ''); let dr21 = dr2.match(/-?\d+(\.\d+)?/g);
        let x1 = +dr21[0]; let y1 = +dr21[1]; let x2 = +dr21[2]; let y2 = +dr21[3]; let rb = +dr12[0];
            //alert( x1+', '+y1+', '+ x2+', '+ y2+', '+ r);
        let ac= arcCenter(x1, y1, x2, y2, rb); let cx = +ac['cx2'];  let cy = +ac['cy2']; 
          //alert( cx+', '+cy);
        
        Xo=cx; Yo=cy;
        //радиус дуги касательной к основной дуге окружности
        K1  =   (Y1*Xo - X1*Yo - X1*X1- Y1*Y1 + X2*X2+ Y2*Y2)/(Xo - X1 + 2*(Y2  - Y1));
        K2 = (Yo - Y1 - 2*(X2- X1))/(Xo - X1 + 2*(Y2  - Y1));
      
        Xc  =  (X1*Yo - Y1*Xo + K1*(Xo - X1))/(Yo - Y1 - K2*(Xo - X1))

        Yc = K1 + Xc*K2; 
        r = Math.sqrt((Xc-X1)*(Xc-X1)+(Yc-Y1)*(Yc-Y1)) ; //alert(r.toFixed(3)+'---')
        }
      } 
      //если объект касания не выбран берем радиус из ввода
      else{  let rv =  +dataField.value; 
        //если радиус не введен то динамический
        if(rv!=''){  r = rv;  } else { r = rd; }
      }  
      if(Number.isFinite(r)){ 
        let ac= arcCenter(X1, Y1, X2, Y2, r); let cx1 = +ac['cx1'];  let cy1 = +ac['cy1']; let cx2 = +ac['cx2'];  let cy2 = +ac['cy2']; 
        //проверяем какой из цетров принадлежит отрезку из центра основной до точки касания
        let attd ='M'+X1.toFixed(accur)+','+Y1.toFixed(accur)+' A'+r.toFixed(accur)+','+r.toFixed(accur)+' 0 '+largeArcFlag+' '+sweepFlag+' '+X2.toFixed(accur)+','+Y2.toFixed(accur); 
        element.setAttribute('d', attd);  
        
        if(X1>X2){ xs=X2; ys=Y2; xe=X1; ye=Y1; } else if(X1<X2) { xs=X1; ys=Y1; xe=X2; ye=Y2; } 
        else if(X1===X2) {  if(Y1>Y2) { xs=X1; ys=Y1; xe=X2; ye=Y2; } else { xs=X2; ys=Y2; xe=X1; ye=Y1; }  } 
                     
        let arcPos1 = positionPoint(xs, ys, xe, ye, cx1, cy1); 
        let arcPos2 = positionPoint(xs, ys, xe, ye, cx2, cy2);  

        if(sweepFlag===1){ if(X1>X2){ xp='right' } else if(X1<X2) { xp='left'; } else if(X1===X2) {  if(Y1>Y2) { xp='left'; } else{ xp='right'; } }  } 
        else { if(X1>X2){ xp='left' } else if(X1<X2){ xp='right'; } else if(X1===X2) {  if(Y1>Y2) { xp='right'; } else{ xp='left'; }  }   }

        if(largeArcFlag===1){  if(xp===arcPos1){ cx=cx1; cy=cy1; } else { cx=cx2; cy=cy2; } }
        else{ if(xp!==arcPos1){ cx=cx1; cy=cy1; } else { cx=cx2; cy=cy2; }
        }
        n_click=0; element=null; infoField.innerText = 'Начальная точка'; dataField.style.display = 'none'; 
        createElementSvg('circle',['cx',cx,'cy',cy,'r',r,'stroke','red','stroke-width',0.2,'fill','none']); 
        //createElementSvg('circle',['cx',cx2,'cy',cy2,'r',r,'stroke','red','stroke-width',0.2,'fill','none']); 
        //createElementSvg('circle',['cx',cx,'cy',cy,'r',rb,'stroke','red','stroke-width',0.2,'fill','none']); 
      }
      else{ alert('Радиус только числа');  dataField.focus();   }    
    }
  }

 //Прямоугольник
 else if(graphType==='rect'){
    if(n_click===0){ infoField.innerText ='Конечная точка'; createElementSvg('path',['stroke',colorStroke,'stroke-width',widthStroke,'fill','none']); n_click=1; }
    else{ element.setAttribute('d', attd); n_click=0; element=null;  infoField.innerText = 'Начальная точка';
    }
  }

 //Область заполнения
 else if(graphType==='addfill1'){
    if(n_click===0){ 
    let listObj = Layer.querySelectorAll('line, circle, ellipse, path');
    let L=100; let deltaDeg = Math.PI/20; 
    for(let j=0; j<5; j++){
      let deg = deltaDeg*j; let xe=X1-L*Math.cos(deg); let ye=Y1-L*Math.sin(deg); //alert(xe+', '+ye)
      let dl = Infinity; let xi1, yi1;
      for(let i=0; i<listObj.length; i++){
        switch (listObj[i].tagName){
          case 'line':  
          let x1 = +listObj[i].getAttribute('x1');  let y1 = +listObj[i].getAttribute('y1'); let x2 = +listObj[i].getAttribute('x2');  let y2 = +listObj[i].getAttribute('y2');
           
          let ip1 = intersecPoint(X1, Y1, xe, ye, x1, y1, x2, y2);  let xi = +ip1['xi'];  let yi = +ip1['yi'];  
          let bs1 = belongSegment(x1, y1, x2, y2, xi, yi);  let bs2 = belongSegment(X1, Y1, xe, ye, xi, yi);  
 
          if(bs1&&bs2){ let dl1 = (X1-xi)*(X1-xi)+(Y1-yi)*(Y1-yi); 
            if(dl1<dl){  dl=dl1; xi1=xi; yi1=yi; il=i};
          } 
          break;
        }
      } 
      if(xi1&&yi1){ 
        createElementSvg('line', ['x1',X1.toFixed(accur),'y1',Y1.toFixed(accur),'x2',xi1.toFixed(accur),'y2',yi1.toFixed(accur),'stroke','red','stroke-width',0.2]);
    let dlo=1000; let xe2=xi1+100;  let xi3, yi3;   // alert(il.toFixed(2)+', ')
 for(let k=0; k<listObj.length; k++){
      if(k!=il){
        switch (listObj[k].tagName){
          case 'line':  
          let x11 = +listObj[k].getAttribute('x1');  let y11 = +listObj[k].getAttribute('y1'); let x21 = +listObj[k].getAttribute('x2');  let y21 = +listObj[k].getAttribute('y2');
           
          let ip2 = intersecPoint(xi1, yi1, xe2, yi1, x11, y11, x21, y21);  let xi2 = +ip2['xi'];  let yi2 = +ip2['yi'];  
          let bs3 = belongSegment(x11, y11, x21, y21, xi2, yi2);  let bs4 = belongSegment(xi1, yi1, xe2, yi1, xi2, yi2);  
 
          if(bs3&&bs4){ let dl2 = (xi1-xi2)*(xi1-xi2)+(yi1-yi2)*(yi1-yi2); 
            if(dl2<dlo){  dlo=dl2; xi3=xi2; yi3=yi2;  };
          } 
          break;
        } }
      } 
      if(xi3&&yi3){ 
        createElementSvg('line', ['x1',xi1.toFixed(accur),'y1',yi1.toFixed(accur),'x2',xi3.toFixed(accur),'y2',yi3.toFixed(accur),'stroke','red','stroke-width',0.2]);

      }
     }
    }
    // createElementSvg('path',['stroke',colorStroke,'stroke-width',widthStroke,'fill','green']); 
    n_click=0; element=null;  infoField.innerText = 'Точка внутри области';
    }
  }

//Область заполнения
 else if(graphType==='addfill'){
    if(n_click===0){ 
    let listObj = Layer.querySelectorAll('line, circle, ellipse, path');
    let L=40; let deltaDeg = Math.PI/20; 
    for(let j=0; j<40; j++){
      let deg = deltaDeg*j; let xe=X1-L*Math.cos(deg); let ye=Y1-L*Math.sin(deg); //alert(xe+', '+ye)
      let dl = Infinity; 
      for(let i=0; i<listObj.length; i++){
        switch (listObj[i].tagName){
          case 'line':  
          let x1 = +listObj[i].getAttribute('x1');  let y1 = +listObj[i].getAttribute('y1'); let x2 = +listObj[i].getAttribute('x2');  let y2 = +listObj[i].getAttribute('y2');
          let ip1 = intersecPoint(X1, Y1, xe, ye, x1, y1, x2, y2);  let xi = +ip1['xi'];  let yi = +ip1['yi'];  
          //если ли точка пересечения пренадлежит обоим отрезкам
          let bs1 = belongSegment(x1, y1, x2, y2, xi, yi);  let bs2 = belongSegment(X1, Y1, xe, ye, xi, yi);  
          if(bs1&&bs2){ let dli = (X1-xi)*(X1-xi)+(Y1-yi)*(Y1-yi); if(dli<dl){ dl=dli; xe=xi; ye=yi;  } } 
          break;
        }
      } 
      if(xe&&ye){ 
        createElementSvg('line', ['x1',X1.toFixed(accur),'y1',Y1.toFixed(accur),'x2',xe.toFixed(accur),'y2',ye.toFixed(accur),'stroke','red','stroke-width',0.2]); 
        if(xe<=X1){ xe1=xe+10} else{ xe1=xe-10; }
        createElementSvg('line', ['x1',xe.toFixed(accur),'y1',ye.toFixed(accur),'x2',xe1.toFixed(accur),'y2',ye.toFixed(accur),'stroke','red','stroke-width',0.2]); 

      }
         
    }
   
    n_click=0; element=null;  infoField.innerText = 'Точка внутри области';
    }
  }

//Текст
 else if(graphType==='text'){
    if(n_click===0){
      element = svg.querySelector('.selected');
      if(element){ if(element.tagName==='text'){ dataField.value=element.textContent;  } else{ alert('Элемент не является текстовым'); } 
      }
      else{ createElementSvg('text',['x',X1.toFixed(accur),'y',Y1.toFixed(accur),'stroke','none','stroke-width',0.1,'fill',colorStroke]);  }
      infoField.innerText ='Введите текс'; dataField.style.display = 'block'; dataField.focus(); n_click=1;
    } 
    else{
      if(dataField.value!==''){
        element.textContent = dataField.value; 
        element.classList.remove('selected'); 
        if(element.getAttribute('class')==''){ element.removeAttribute('class'); }
      } else{ element.remove(); }
      n_click=0; element=null; dataField.value=''; dataField.style.display = 'none'; infoField.innerText = 'Точка вставки или выбрать';
    }
  }

//Прямоугольник выбора объектов
  else if(graphType==='rectselect'){
    if(n_click===0){ infoField.innerText ='Конечная точка';  createElementSvg('path',['stroke','none','stroke-width',widthStroke,'fill','rgba(100,250,100,0.5)']); n_click=1; }
    else{ 
      let listObj = Layer.querySelectorAll('line, circle, ellipse, path, text');
      for(let i=0; i<listObj.length; i++){
        switch (listObj[i].tagName) {
          case 'line':
            let x1 = +listObj[i].getAttribute('x1');  let y1 = +listObj[i].getAttribute('y1'); let x2 = +listObj[i].getAttribute('x2');  let y2 = +listObj[i].getAttribute('y2');
            if((x1-X1)*(x1-X2)<= 0 && (y1-Y1)*(y1-Y2)<=0 && (x2-X1)*(x2-X2)<=0 && (y2-Y1)*(y2-Y2)<=0){  listObj[i].classList.add('selected');  }   
          break;
          case 'circle': case 'ellipse':
            let cx = +listObj[i].getAttribute('cx');  let cy = +listObj[i].getAttribute('cy'); 
            if((cx-X1)*(cx-X2)<= 0 && (cy-Y1)*(cy-Y2)<=0){  listObj[i].classList.add('selected');  }   
          break;
          case 'text':
            let  xt = +listObj[i].getAttribute('x');  let yt = +listObj[i].getAttribute('y'); 
            if((xt-X1)*(xt-X2)<= 0 && (yt-Y1)*(yt-Y2)<=0){   listObj[i].classList.add('selected');  } 
          break;
          case 'path':
            let  d = listObj[i].getAttribute('d');  
            let regArc = /A\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*[01]\s*[,\s+]\s*[01]/g;
            let dr1 = d.replace(regArc, 'ARC');  let dr2 = dr1.match( /-?\d+(\.\d+)?/g); let pn = 0;
            for(let j=0; j<dr2.length-1; j=j+2){ if((dr2[j]-X1)*(dr2[j]-X2)<= 0 && (dr2[j+1]-Y1)*(dr2[j+1]-Y2)<=0){ pn++; } } 
            if(pn===0.5*dr2.length){ listObj[i].classList.add('selected'); }
            break;
        }
      }
      element.remove(); n_click=0; 
      infoField.innerText = 'Начальная точка';
    }
  }

 //Размерная линия
 else if(graphType==='dimenline'){
    if(n_click===0){ createElementSvg('path',['class','dimenline']); 
      textelem = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textelem.setAttribute('class', 'dimentext');
      element.after(textelem); element.after('\n');
      infoField.innerText = 'Конечная точка'; 
      n_click=1;
    }
    else if(n_click===1){ element.setAttribute('d', attd); infoField.innerText = 'Расстояние'; n_click=2; }
    else{ element.setAttribute('d', attd); element=null; infoField.innerText = 'Начальная точка'; n_click=0;  }
  }

 //Резистор
 else if(graphType==='resistor'){
    if(n_click===0){ createElementSvg('path',['stroke',colorStroke,'stroke-width','0.2','fill','none','class','resistor']);
      textelem = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textelem.setAttribute('font-size', '1.8px'); textelem.setAttribute('stroke', 'none'); textelem.setAttribute('fill', colorStroke);
      element.after(textelem); element.after('\n');
      dataField.style.display = 'block';   infoField.innerText ='Номинал'; n_click=1; 
    }
    else{ 
      element.setAttribute('d', attd); n_click=0;  infoField.innerText = 'Начальная точка'; 
      if(dataField.value===''){ textelem.remove(); }
      createElementSvg('circle',['cx',X1.toFixed(accur),'cy',Y1.toFixed(accur),'r','0.5','stroke',colorStroke,'stroke-width',widthStroke,'fill','none']);
      createElementSvg('circle',['cx',X2.toFixed(accur),'cy',Y2.toFixed(accur),'r','0.5','stroke',colorStroke,'stroke-width',widthStroke,'fill','none']);
      dataField.style.display = 'none';  dataField.value='';  element=null;
    }
  }

//Микросхема в корпусе DIP
 else if(graphType==='chipdip'){
    if(n_click===0){ createElementSvg('path',['stroke',colorStroke,'stroke-width','0.2','fill','none','class','chipdip']);
      textelem = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textelem.setAttribute('font-size', '1.8px'); textelem.setAttribute('stroke', 'none'); textelem.setAttribute('fill', colorStroke);
      element.after(textelem); element.after('\n');
      dataField.style.display = 'block';   infoField.innerText ='Тип корпуса; Маркировка'; n_click=1; 

    }
    else{ 
      element.setAttribute('d', attd); 
        let dataFieldText =  dataField.value;
        if(dataFieldText!==''){ dataFieldText = dataFieldText.replaceAll(' ', '').split(';')
         let textchip = dataFieldText[1]; if(!textchip) { textelem.remove(); }
      } else { textelem.remove();  }
      for(let i=0; i<nchip*4; i=i+2){ createElementSvg('circle',['cx',arrpadschip[i],'cy',arrpadschip[i+1],'r','0.5','stroke',colorStroke,'stroke-width',widthStroke,'fill','none']);  }
      dataField.style.display = 'none';  dataField.value=''; element=null; n_click=0;  infoField.innerText = 'Начальная точка'; 
    }
  }

//Сопряжение
    else if(graphType==='conarc'){
        if(n_click===0){ 
            listObj = svg.querySelectorAll('.selected');
            if(listObj.length===2){ infoField.innerText ='Радиус сопряжения'; dataField.style.display = 'block';  dataField.focus();  n_click=1;
                for(let i=0; i<listObj.length; i++){ listObj[i].classList.remove('selected'); listObj[i].classList.add('captured');  }
            }
            else{ alert('Выбирите два объекта'); }       
         }
        else{
            let r =  +dataField.value;
            if(r!=''){
                if(Number.isFinite(r)){
                    let  x1 = +listObj[0].getAttribute('x1');  let y1 = +listObj[0].getAttribute('y1'); let  x2 = +listObj[0].getAttribute('x2');  let y2 = +listObj[0].getAttribute('y2');
                    let  x3 = +listObj[1].getAttribute('x1');  let y3 = +listObj[1].getAttribute('y1'); let  x4 = +listObj[1].getAttribute('x2');  let y4 = +listObj[1].getAttribute('y2');
                    let ca = conArc(x1, y1, x2, y2, x3, y3, x4, y4, r);
                    let xr1 = ca['xr1'].toFixed(accur);  let yr1 = ca['yr1'].toFixed(accur);   let xr2 = ca['xr2'].toFixed(accur); let yr2 = ca['yr2'].toFixed(accur);  let sf = ca['sf']; 
                    let xc1 = ca['xc1'].toFixed(accur);  let yc1 = ca['yc1'].toFixed(accur);   let xc2 = ca['xc2'].toFixed(accur); let yc2 = ca['yc2'].toFixed(accur); 
                    let attd ='M'+xr1+','+yr1+' A'+r+','+r+' 0 0 '+sf+' '+xr2+','+yr2; 
                    setAttributes(listObj[0], ['x1',xr1,'y1',yr1,'x2',xc1,'y2',yc1]);  
                    setAttributes(listObj[1], ['x1',xr2,'y1',yr2,'x2',xc2,'y2',yc2]);  
                    listObj[0].classList.remove('captured'); listObj[1].classList.remove('captured'); 
                    if(listObj[0].getAttribute('class')==''){ listObj[0].removeAttribute('class'); }
                    if(listObj[1].getAttribute('class')==''){ listObj[1].removeAttribute('class'); }
                    createElementSvg('path',['d',attd,'stroke',colorStroke,'stroke-width',widthStroke,'fill','none']);

                    infoField.innerText ='Выбирите объекты';  dataField.style.display = 'none';   n_click=0;  element=null; 
                } else{ alert('Радиус только числа');  dataField.focus();   }
            } else{ alert('Задайте радиус');  dataField.focus();   }
        }     
    }

//Параллельная и перпендикулярная  прямые
  else if( graphType==='parline' || graphType==='perline' ){
    capLine = svg.querySelector('.selected');
    let x1 = +capLine.getAttribute('x1');  let y1 = +capLine.getAttribute('y1');  let x2 = +capLine.getAttribute('x2'); let y2 = +capLine.getAttribute('y2');
    let x21 =(x2-x1)/2; let y21= (y2-y1)/2;
    if(n_click===0){
      dataField.style.display = 'block'; 
      if(capLine.tagName === 'line'){
        let pl = perLine(x1, y1, x2, y2, X1, Y1);  let dx = +pl['dx']; let dy = +pl['dy']; 
        cloneElem = capLine.cloneNode(true);
        capLine.after(cloneElem);  capLine.after('\n'); 
        cloneElem.classList.remove('selected');  if(cloneElem.getAttribute('class')==''){ cloneElem.removeAttribute('class'); }
        if( graphType==='perline'){ xs=X1-y21; ys=Y1+x21;  xe= X1+y21; ye= Y1-x21; }
        if( graphType==='parline'){ xs=x1+dx; ys=y1+dy; xe=x2+dx; ye=y2+dy; }
             cloneElem.setAttribute('x1', xs.toFixed(accur));  cloneElem.setAttribute('y1', ys.toFixed(accur));  
         cloneElem.setAttribute('x2', xe.toFixed(accur));  cloneElem.setAttribute('y2', ye.toFixed(accur));  
        n_click=1;
      } else { alert('Объект не является отрезком'); }
    }
    else{
      let dataFieldText =  dataField.value; let dx, dy;
      if(dataFieldText==''){
        let pl = perLine(x1, y1, x2, y2, X2, Y2);   dx = +pl['dx'];  dy = +pl['dy']; 
      }
      else{
        let dl = Math.sqrt(x21*x21+y21*y21);
        dy = x21*dataFieldText/dl; dx = y21*dataFieldText/dl;
        if( positionPoint(x1, y1, x2, y2, X2, Y2)=='right' ){ dx=-dx; dy=dy } else{ dx=dx; dy=-dy;}
      }
      if( graphType==='perline'){ xs=X2-y21; ys=Y2+x21;  xe= X2+y21; ye= Y2-x21; }
      if( graphType==='parline'){ xs=x1+dx; ys=y1+dy; xe=x2+dx; ye=y2+dy; }
      cloneElem.removeAttribute('transform'); 
      cloneElem.setAttribute('x1', xs.toFixed(accur));  cloneElem.setAttribute('y1', ys.toFixed(accur));  
      cloneElem.setAttribute('x2', xe.toFixed(accur));  cloneElem.setAttribute('y2', ye.toFixed(accur));  
      n_click=0; cloneElem=null; dataField.style.display = 'none'; }
  }

//Обрезка (выравнивание) объектов
    else if(graphType==='trimline'){
        if(n_click===0){
            listObj = svg.querySelectorAll('.selected');
            if(listObj.length>0){ 
                infoField.innerText ='Линия обрезки'; n_click=1;
                for(let i=0; i<listObj.length; i++){ listObj[i].classList.remove('selected'); listObj[i].classList.add('captured');   }
             }
            else{ alert('Не выбран ни один объект'); }       
        }
        else if(n_click===1){ infoField.innerText ='Сторона обрезки'; n_click=2; }
        else{ 
          let trimObj = svg.querySelector('.selected');   
          //если линия обрезки путь 
          if(trimObj.tagName === 'path'){
            let d = trimObj.getAttribute('d');  
            let regArc = /A\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*[01]\s*[,\s+]\s*[01]/g;
            let dr1 = d.match(regArc); 
            let dr12 = dr1[0].match(/-?\d+(\.\d+)?/g);
            let dr2 = d.replace(regArc, ''); 
            let dr21 = dr2.match(/-?\d+(\.\d+)?/g);
            let x1 = +dr21[0]; let y1 = +dr21[1]; let x2 = +dr21[2]; let y2 = +dr21[3]; let r = +dr12[0];
             //alert( x1+', '+y1+', '+ x2+', '+ y2+', '+ r);
           let ac= arcCenter(x1, y1, x2, y2, r); let cx = +ac['cx2'];  let cy = +ac['cy2']; 
           alert( cx+', '+cy);
createElementSvg('circle',['cx',cx,'cy',cy,'r',r,'stroke','red','stroke-width',0.2,'fill','none']); 
            for(let i=0; i<listObj.length; i++){
                if(listObj[i].tagName === 'line'){ 
                }
            }
          }
          //если линия обрезки отрезок
          if(trimObj.tagName === 'line'){
            let  x1 = +trimObj.getAttribute('x1');  let y1 = +trimObj.getAttribute('y1'); let  x2 = +trimObj.getAttribute('x2');  let y2 = +trimObj.getAttribute('y2');
            
            for(let i=0; i<listObj.length; i++){
                if(listObj[i].tagName === 'line'){
                    let  x3 = +listObj[i].getAttribute('x1');  let y3 = +listObj[i].getAttribute('y1'); let  x4 = +listObj[i].getAttribute('x2');  let y4 = +listObj[i].getAttribute('y2');
                    let ip =intersecPoint(x1, y1, x2, y2, x3, y3, x4, y4);  let xi = +ip['xi'];  let yi = +ip['yi']; 
                    let trimPos = positionPoint(x1, y1, x2, y2, X3, Y3); 
                       //Проверка положения точек относительно линии выравнивания
                       let pp1 = positionPoint(x1, y1, x2, y2, x3, y3);
                       let pp2 = positionPoint(x1, y1, x2, y2, x4, y4);
                       if(trimPos == pp1 && trimPos != pp2){ xc = x4; yc = y4; } 
                       else if(trimPos != pp1 && trimPos == pp2){ xc = x3; yc = y3; }
                       else if(trimPos != pp1 && trimPos != pp2  || trimPos == pp1 && trimPos == pp2){ 
                          let dl1 = (xi-x3)*(xi-x3)+(yi-y3)*(yi-y3); let dl2 = (xi-x4)*(xi-x4)+(yi-y4)*(yi-y4); 
                          if(dl1>dl2){ xc = x3; yc = y3; } else{ xc = x4; yc = y4; }
                       }
                      setAttributes(listObj[i], ['x1',xc.toFixed(accur),'y1',yc.toFixed(accur),'x2',xi.toFixed(accur),'y2',yi.toFixed(accur)]);  
                      
                }
                else if(listObj[i].tagName === 'circle' || listObj[i].tagName === 'ellipse'){ 
                  let  cx = +listObj[i].getAttribute('cx');  let cy = +listObj[i].getAttribute('cy'); let rx; let ry; let ip;
                  if(listObj[i].tagName === 'circle'){
                    rx = +listObj[i].getAttribute('r');   ry = rx;
                    ip = intersecPointCircleLine(x1, y1, x2, y2, cx, cy, rx); let xi1 = +ip['xi1'];  let yi1 = +ip['yi1']; let xi2 = +ip['xi2'];  let yi2 = +ip['yi2']; 
                  }
                  else if(listObj[i].tagName === 'ellipse'){
                    rx = +listObj[i].getAttribute('rx');  ry = +listObj[i].getAttribute('ry'); 
                    ip = intersecPointEllipseLine(x1, y1, x2, y2, cx, cy, rx, ry); let xi1 = +ip['xi1'];  let yi1 = +ip['yi1']; let xi2 = +ip['xi2'];  let yi2 = +ip['yi2']; 
                  }
                  if(Number.isFinite(xi1)){ 
                    if(xi1>xi2){ xs=xi2; ys=yi2; xe=xi1; ye=yi1; } else if(xi1<xi2) { xs=xi1; ys=yi1; xe=xi2; ye=yi2; } 
                    else if(xi1==xi2) {  if(yi1>yi2) { xs=xi1; ys=yi1; xe=xi2; ye=yi2; } else { xs=xi2; ys=yi2; xe=xi1; ye=yi1; }  } 
                    if(ys>ye && xs!=xe){ xp=xe; yp=ys; }  else if(ys<ye && xs!=xe){ xp=xs; yp=ye; } else if(ys==ye && xs!=xe){ xp=xs; yp=ye+1; } else if(xs==xe) { xp=xs+1; yp=ye; } 
                    let valPositionCenter =  positionPoint(xs, ys, xe, ye, cx, cy); 
                    let valPositionPoint =  positionPoint(xs, ys, xe, ye, xp, yp);
                    let trimPos = positionPoint(xs, ys, xe, ye, X3, Y3); 
                    //если точка обрезки и центр окружности с одной строны от отрезка то меньшая дуга
                    if(trimPos == valPositionCenter ) { largeArcFlag = 0;
                      //если дуга меньшая и если точка ориентира и центр окружности с одной стороны то по часовой
                      if(valPositionPoint == valPositionCenter ){ sweepFlag = 1;  } else{ sweepFlag = 0;  }
                      //если дуга большая и если точка ориентира и центр окружности (не принадлежит отрезку) с одной стороны то против часовой
                    } else { largeArcFlag = 1;  
                      if(valPositionPoint == valPositionCenter ){ sweepFlag = 0;  } 
                      //если точка ориентира и центр окружности не с одной стороны, проверяем на принадлежность центра отрезку
                      else{ 
                        if(valPositionCenter === 'online' ){  if(trimPos == valPositionPoint ) { sweepFlag = 1;  }  else { sweepFlag = 0;  }   }
                        else { sweepFlag = 1;  } 
                      }
                    } 
                    //если точка ориентира и центр с одной стороны то против часов
                    attd ='M'+xs.toFixed(accur)+','+ys.toFixed(accur)+' A'+rx.toFixed(accur)+','+ry.toFixed(accur)+' 0 '+largeArcFlag+' '+sweepFlag+' '+xe.toFixed(accur)+','+ye.toFixed(accur); 
                    objStroke = listObj[i].getAttribute('stroke'); if(!objStroke){ objStroke = listObj[i].parentElement.getAttribute('stroke'); }
                    objStrokeWidth = listObj[i].getAttribute('stroke-width'); if(!objStrokeWidth){ objStrokeWidth = listObj[i].parentElement.getAttribute('stroke-width'); }
              
                    createElementSvg('path',['d',attd,'stroke',objStroke,'stroke-width',objStrokeWidth]);
                    listObj[i].remove();
                  }
                  else{ alert('Нет пересечений'); }
                }
                 
                listObj[i].classList.remove('captured'); 
                if(listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }
            }
          }
            trimObj.classList.remove('selected');  if(trimObj.getAttribute('class')==''){ trimObj.removeAttribute('class'); }
            infoField.innerText ='Выбирите объекты'; n_click=0; 
        }
    }

  //Перемещение, копирование объектов
    else if(graphType==='displaceobj' || graphType==='copyobj' ){
        if(n_click===0){
            listObj = svg.querySelectorAll('.selected');
            if(listObj.length>0){ 
                infoField.innerText ='Начальная точка'; n_click=1;
                for(let i=0; i<listObj.length; i++){ 
                  listObj[i].classList.remove('selected'); 
                  if(listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }
                  if(graphType==='copyobj'){   listObj[i].before( listObj[i].cloneNode(true) );}
                  listObj[i].classList.add('captured');   
                }
             }
            else{ alert('Не выбран ни один объект'); }       
        }
        else if(n_click===1){ 
          infoField.innerText ='Конечная точка'; n_click=2; 
        }
        else{ 
           let x21=X3-X2; let y21=Y3-Y2;
           for(let i=0; i<listObj.length; i++){
             switch (listObj[i].tagName) {
               case 'line':
                let  x1 = +listObj[i].getAttribute('x1');  let y1 = +listObj[i].getAttribute('y1'); 
                let  x2 = +listObj[i].getAttribute('x2');  let y2 = +listObj[i].getAttribute('y2');
                listObj[i].setAttribute('x1', (x1+x21).toFixed(accur));  listObj[i].setAttribute('y1', (y1+y21).toFixed(accur)); 
                listObj[i].setAttribute('x2', (x2+x21).toFixed(accur));  listObj[i].setAttribute('y2', (y2+y21).toFixed(accur)); 
               break;
               case 'circle':
                let  cx = +listObj[i].getAttribute('cx');  let cy = +listObj[i].getAttribute('cy'); 
                listObj[i].setAttribute('cx', (cx+x21).toFixed(accur));  listObj[i].setAttribute('cy', (cy+y21).toFixed(accur)); 
               break; 
               case 'text':
                let  x = +listObj[i].getAttribute('x');  let y = +listObj[i].getAttribute('y'); 
                listObj[i].setAttribute('x', (x+x21).toFixed(accur));  listObj[i].setAttribute('y', (y+y21).toFixed(accur)); 
               break;
               case 'path':
                let  d = listObj[i].getAttribute('d');  
                let regArc = /A\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*[01]\s*[,\s+]\s*[01]/g;
                let arrArc = d.match(regArc); let dr1 = d.replace(regArc, 'ARC'); 
                let k=0;  let dr2 = dr1.replace( /-?\d+(\.\d+)?/g, function(match){if(k%2!=0){ delta = y21 } else{ delta = x21 }; k++; return (+match+delta).toFixed(accur); } ); 
                k=0;  let dr3 = dr2.replace( /ARC/g, function(match){  return arrArc[k]; k++  } ); 
                listObj[i].setAttribute('d', dr3);  
               break;
              }
              listObj[i].classList.remove('captured'); 
              if(listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }
              listObj[i].removeAttribute('transform'); 
              if(graphType==='copyobj'){ listObj[i].before( listObj[i].cloneNode(true) );  listObj[i].classList.add('captured');  }; 
              
          }
          if(graphType==='copyobj'){ infoField.innerText ='Точка вставки';  X2=X3; Y2=Y3;  n_click=2; } 
          else {  infoField.innerText ='Выбирите объекты';  n_click=0; }
        }
    }

//Перемещение объектов на другой слой
    else if(graphType==='displacetolayer'){
        if(n_click===0){
            listObj = svg.querySelectorAll('.selected');
            if(listObj.length>0){ 
                infoField.innerText ='Выбирите слой'; n_click=1;
                for(let i=0; i<listObj.length; i++){ listObj[i].classList.remove('selected'); listObj[i].classList.add('captured');   }
             }
            else{ alert('Не выбран ни один объект'); }   
        }    
        else{ 
          for(let i=0; i<listObj.length; i++){ 
            if(listObj[i].getAttribute('stroke')){
              if(listObj[i].getAttribute('stroke')===Layer.getAttribute('stroke')){ listObj[i].removeAttribute('stroke'); }
            }
            else{
              if(listObj[i].parentElement.getAttribute('stroke')!==Layer.getAttribute('stroke')){ listObj[i].setAttribute('stroke', listObj[i].parentElement.getAttribute('stroke')); }
            }
            if(listObj[i].getAttribute('stroke-width')){
              if(listObj[i].getAttribute('stroke-width')===Layer.getAttribute('stroke-width')){ listObj[i].removeAttribute('stroke-width'); }
            }
            else{
              if(listObj[i].parentElement.getAttribute('stroke-width')!==Layer.getAttribute('stroke-width')){ listObj[i].setAttribute('stroke-width', listObj[i].parentElement.getAttribute('stroke-width')); }
            }
            if(listObj[i].getAttribute('fill')){
              if(listObj[i].getAttribute('fill')===Layer.getAttribute('fill')){ listObj[i].removeAttribute('fill'); }
            }
            else{
              if(listObj[i].parentElement.getAttribute('fill')!==Layer.getAttribute('fill')){ listObj[i].setAttribute('fill', listObj[i].parentElement.getAttribute('fill')); }
            }
            Layer.append(listObj[i]); Layer.append('\n');  listObj[i].classList.remove('captured'); 
            if(listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }
            if(listObj[i].getAttribute('transform')==''){ listObj[i].removeAttribute('transform'); }
          }
          infoField.innerText ='Выбирите объекты'; n_click=0;
        }
    }

//Слияние  объектов в элемент пути
    else if(graphType==='merger'){
      if(n_click===0){
        listObj = svg.querySelectorAll('.selected');
        if(listObj.length>0){ 
          if(listObj[0].tagName === 'line'){
            //Массив всех точек
            let arrP=[];
            for(let i=0; i<listObj.length; i++){ 
              if(listObj[i].tagName === 'line'){
                let  x1 = listObj[i].getAttribute('x1');  let y1 = listObj[i].getAttribute('y1'); let  x2 = listObj[i].getAttribute('x2');  let y2 = listObj[i].getAttribute('y2');
                arrP.push((x1+','+y1),(x2+','+y2));  
              }
              listObj[i].remove(); 
            } 
            //перебор массива точек по алгоритму: проверка если первый элемент массива совпадает с одним из последующих, то
            //проверяется индекс совпадения плюс один на четность, если четный элемент удаляется вместе с предыдущим, 
            //если нечетный то вместе с последующим, удаленные элементы копируются в начало массива так чтобы найденный был вторым.
            //В последующих итерациях удаленные элементы копируются сразу после i-того так чтобы найденный был следующим после i-того
           
            let ind; let p1; let p2
            for(let i=0; i<arrP.length; i++){ 
              ind = arrP.indexOf(arrP[i], i+1);
              if(ind!=-1)  { 
                if(i==0){ 
                  if((ind+1) % 2 === 0){ p1=arrP[ind]; p2= arrP[ind-1]; arrP.splice(ind-1, 2); arrP.unshift(p2,p1);  i=2; } 
                  else{ p1=arrP[ind]; p2= arrP[ind+1]; arrP.splice(ind, 2); arrP.unshift(p2,p1);  i=2; } 
                } 
                else{
                  if((ind+1) % 2 === 0){ p1=arrP[ind]; p2= arrP[ind-1]; arrP.splice(ind-1, 2); arrP.splice((i+1), 0, p1, p2); i++; } 
                  else{ p1=arrP[ind]; p2= arrP[ind+1]; arrP.splice(ind, 2);  arrP.splice(i+1, 0, p1, p2); i++; } 
                }
              }    
            }
           //удаляются дубли координат
           let attd=[];
           for(let i=0; i<arrP.length; i=i+2){  attd.push(arrP[i]); } attd.push(arrP[arrP.length-1]);

           createElementSvg('path',['d','M'+attd.join(','),'stroke','red','stroke-width',widthStroke]);
          }
             infoField.innerText ='Выбирите объекты'; n_click=0;
            }
            else{ alert('Не выбран ни один объект'); }   
        }   
    }

  //Круговой массив
  else if(graphType==='array-circle'){
    let listObj = svg.querySelectorAll('.selected');
    if(n_click===0){
      if(listObj.length>0){ dataField.style.display = 'block';    infoField.innerText ='Количество; угол'; n_click=1; }
      else{ alert('Не выбран ни один объект'); }      
    }
    else{ 
       let dataFieldText =  dataField.value;
       if(dataFieldText!=''){
         dataFieldText = dataFieldText.replaceAll(' ', '').split(';')
         let n = +dataFieldText[0]; let deg = +dataFieldText[1]; 
         if(!deg){ deg = 360/n };
         for(let i=0; i<listObj.length; i++){
           listObj[i].classList.remove('selected'); 
           if(listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }
           if(listObj[i].tagName === 'line'){
             let  x1 = +listObj[i].getAttribute('x1');  let y1 = +listObj[i].getAttribute('y1'); let  x2 = +listObj[i].getAttribute('x2');  let y2 = +listObj[i].getAttribute('y2');
             let arrPointOne = arrayCircle(X2, Y2, x1, y1, n, deg);  let arrPointTwo =  arrayCircle(X2, Y2, x2, y2, n, deg); 
             for(let j=0; j<arrPointOne.length-1; j=j+2){   
               let cloneElem = listObj[i].cloneNode(true); listObj[i].after(cloneElem);  listObj[i].after('\n'); 
             cloneElem.setAttribute('x1', arrPointOne[j].toFixed(accur));  cloneElem.setAttribute('y1', arrPointOne[j+1].toFixed(accur)); cloneElem.setAttribute('x2',arrPointTwo[j].toFixed(accur)); cloneElem.setAttribute('y2',arrPointTwo[j+1].toFixed(accur));
           }
          }
          else if(listObj[i].tagName === 'circle'){
            let cx = +listObj[i].getAttribute('cx'); let cy = +listObj[i].getAttribute('cy'); let r = +listObj[i].getAttribute('r');
            let arrPointOne = arrayCircle(X2, Y2, cx, cy, n, deg); 
            for(let j=0; j<arrPointOne.length-1; j=j+2){
               let cloneElem =listObj[i].cloneNode(true); listObj[i].after(cloneElem); listObj[i].after('\n'); 
               cloneElem.setAttribute('cx', arrPointOne[j].toFixed(accur));  cloneElem.setAttribute('cy', arrPointOne[j+1].toFixed(accur)); 
            }
          }
          
        }
        dataField.style.display = 'none';  dataField.value = ''; infoField.innerText ='Выбирите объекты';    n_click=0; element=null; 
      } else{ alert('Введите количество копий и угол между ними, либо только количество');  dataField.focus(); }
    }
  }
 
  //Линейный массив
  else if(graphType==='arrayline'){
    let listObj = svg.querySelectorAll('.selected');
    if(n_click===0){
      if(listObj.length>0){ dataField.style.display = 'block';  dataField.focus();  infoField.innerText ='Кол-во по X; Кол-во по Y'; n_click=1; }
      else{ alert('Не выбран ни один объект'); }      
    }
    else{ 
       let dataFieldText =  dataField.value;
       if(dataFieldText!=''){
         dataFieldText = dataFieldText.replaceAll(' ', '').split(';')
         let nx = +dataFieldText[0]; let sx = +dataFieldText[1]; let ny = +dataFieldText[2]; let sy = +dataFieldText[3];

         if(!ny||!sy){ ny = 1; sy = 0; }
         for(let i=0; i<listObj.length; i++){
           listObj[i].classList.remove('selected'); 
           if(listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }
           if(listObj[i].tagName === 'line'){
             let  x1 = +listObj[i].getAttribute('x1');  let y1 = +listObj[i].getAttribute('y1'); let  x2 = +listObj[i].getAttribute('x2');  let y2 = +listObj[i].getAttribute('y2');
             for(let k=0; k<ny; k++){
               for(let j=0; j<nx; j++){ if(k || j){ let cloneElem =listObj[i].cloneNode(true);  listObj[i].after(cloneElem);  listObj[i].after('\n'); 
                 cloneElem.setAttribute('x1', (x1+sx*j).toFixed(accur));  cloneElem.setAttribute('y1', (y1+sy*k).toFixed(accur)); cloneElem.setAttribute('x2',(x2+sx*j).toFixed(accur)); cloneElem.setAttribute('y2',(y2+sy*k).toFixed(accur)); } }
             }
          }
          else if(listObj[i].tagName === 'circle'){
            let cx = +listObj[i].getAttribute('cx'); let cy = +listObj[i].getAttribute('cy'); 
            for(let k=0; k<ny; k++){
               for(let j=0; j<nx; j++){ if(k || j){ let cloneElem =listObj[i].cloneNode(true);  listObj[i].after(cloneElem);   listObj[i].after('\n');  
               cloneElem.setAttribute('cx', (cx+sx*j).toFixed(accur));  cloneElem.setAttribute('cy', (cy+sy*k).toFixed(accur)); } }
            }
          }
        }
        dataField.style.display = 'none';  dataField.value = ''; infoField.innerText ='Выбирите объекты';    n_click=0; element=null; 
      } else{ alert('Введите количество копий по осям X, Y и расстояние между ними');  dataField.focus(); }
    }
  }

 //Трасировка
else if(graphType==='tracing'){
    
    if(n_click===0){ infoField.innerText ='Вторая точка';  n_click=1; }
    else{ 
     let listObj = svg.querySelectorAll('line, circle, ellipse, path')
     let xs=X1; let ys=Y1; let xe=X2; let ye=Y1;
     let xei, yei, lx1, ly1, lx2, ly2, k;
     for(let j=0; j<15; j++){
      let dl = Infinity; k='NaN';
      for(let i=0; i<listObj.length; i++){
        switch (listObj[i].tagName){
          case 'line':  let x1 = +listObj[i].getAttribute('x1');  let y1 = +listObj[i].getAttribute('y1'); let x2 = +listObj[i].getAttribute('x2');  let y2 = +listObj[i].getAttribute('y2');
           
          let ip1 = intersecPoint(xs, ys, xe, ye, x1, y1, x2, y2);  let xi = +ip1['xi'];  let yi = +ip1['yi'];  
         let bs1 = belongSegment(x1, y1, x2, y2, xi, yi); let bs2 = belongSegment(xs, ys, xe, ye, xi, yi);     
 
         if(bs1&&bs2){ let dl1 = (xs-xi)*(xs-xi)+(ys-yi)*(ys-yi); 
            if(dl1<dl){ 
              dl=dl1; xe=xi; ye=yi;  
              k=(x2-x1)/(y2-y1); if(y1<y2){ lx1=x1; ly1=y1; lx2=x2; ly2=y2;  } else{ lx1=x2; ly1=y2; lx2=x1; ly2=y1;  };
            };
          
          } 
          break;
        }
      } 
//alert(k+' + ')
      if(ys.toFixed(accur)==ye.toFixed(accur)){  if(k>=0){  xe=xe-2; } else if(k<0){ xe=lx2-2; } else{xe=xe} }
      if(xs.toFixed(accur)==xe.toFixed(accur)){  if(k>=0){  ye=ye-2; } else if(k<0){ ye=ly1-2; } else{ye=ye} }
      createElementSvg('line',['x1',xs.toFixed(accur),'y1',ys.toFixed(accur),'x2',xe.toFixed(accur),'y2',ye.toFixed(accur),'stroke','red','stroke-width',widthStroke,]);  
      
      if(xe.toFixed(accur)==X2.toFixed(accur) && ye.toFixed(accur)==Y2.toFixed(accur)){  break; 
       }
      else{ 
        if(ys.toFixed(accur)==ye.toFixed(accur)){ 
          if(k=='NaN'){ xs = xe; ys = ye; xe = xe;  ye=Y2; }
          else{
            xs = xe; ys = ye; xe = xe; ye= ly2+2;  
           // if( Math.abs(ly1-yei) > Math.abs(ly2-yei) ){ } else { ye=ly1-2; } 
          }       
        }
        else if(xs.toFixed(accur)==xe.toFixed(accur)){ 
          if(k=='NaN'){ xs=xe; ys=ye; xe=X2; ye=ye; }  else{ xs = xe; ys = ye; xe = lx1+2; ye= ye;  } }
      }
     }
  n_click=0; element=null;  infoField.innerText = 'Первая точка';   }
  }
 
 //Зеркальное отражение
  else if(graphType==='mirror'){
    if(n_click===0){
       listObj = svg.querySelectorAll('.selected');
       if(listObj.length>0){ infoField.innerText ='Ось симметрии'; n_click=1;
          for(let i=0; i<listObj.length; i++){ listObj[i].classList.remove('selected'); listObj[i].classList.add('captured');  }
       }
       else{ alert('Не выбран ни один объект'); }       
    }
    else{ 
       let axisLine = svg.querySelector('.selected');
       if(axisLine.tagName === 'line'){
         let x1 = +axisLine.getAttribute('x1'); let y1 = +axisLine.getAttribute('y1'); let x2 = +axisLine.getAttribute('x2'); let y2 = +axisLine.getAttribute('y2');
         for(let i=0; i<listObj.length; i++){
           listObj[i].classList.remove('captured');  if(listObj[i].getAttribute('class')==''){ listObj[i].removeAttribute('class'); }  
            let cloneElem =listObj[i].cloneNode(true);  listObj[i].after(cloneElem);   listObj[i].after('\n');  
            if(listObj[i].tagName === 'line'){
               let x3 = +listObj[i].getAttribute('x1'); let y3 = +listObj[i].getAttribute('y1'); let x4 = +listObj[i].getAttribute('x2'); let y4 = +listObj[i].getAttribute('y2');
               let pl1 = perLine(x1, y1, x2, y2, x3, y3);  let xi1 = +pl1['xi']; let yi1 = +pl1['yi'];
               let pl2 = perLine(x1, y1, x2, y2, x4, y4);  let xi2 = +pl2['xi']; let yi2 = +pl2['yi'];
               cloneElem.setAttribute('x1', (2*xi1-x3).toFixed(accur));  cloneElem.setAttribute('y1', (2*yi1-y3).toFixed(accur)); cloneElem.setAttribute('x2',(2*xi2-x4).toFixed(accur)); cloneElem.setAttribute('y2',(2*yi2-y4).toFixed(accur)); 
                }
            else if(listObj[i].tagName === 'circle'){
               let x3 = +listObj[i].getAttribute('cx'); let y3 = +listObj[i].getAttribute('cy'); let r = +listObj[i].getAttribute('r');
               let pl = perLine(x1, y1, x2, y2, x3, y3); let xi = +pl['xi']; let yi = +pl['yi'];
               cloneElem.setAttribute('cx', (2*xi-x3).toFixed(accur));  cloneElem.setAttribute('cy', (2*yi-y3).toFixed(accur)); 
            }
            else if(listObj[i].tagName === 'path'){
              let  d = listObj[i].getAttribute('d');  
              let regArc = /A\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*(-?\d+(\.\d+)?)\s*[,\s+]\s*[01]\s*[,\s+]\s*[01]/g;
              let arrArc = d.match(regArc); let dr1 = d.replace(regArc, 'ARC'); 
              let k=0;  let dr2 = dr1.replace( /(-?\d+(?:\.\d+)?)\s*[,\s+]\s*(-?\d+(?:\.\d+)?)/g, function(match, p1, p2){
                let x3 = +p1; let y3 = +p2;
                let pl = perLine(x1, y1, x2, y2, x3, y3); let xi = +pl['xi']; let yi = +pl['yi'];  k++; 
                return (2*xi-x3).toFixed(accur)+','+(2*yi-y3).toFixed(accur);  } );         
                k=0;  let dr3 = dr2.replace( /ARC/g, function(match){ if(arrArc[k].slice(-1)==='1'){ return arrArc[k].slice(0, -1)+' 0'} else{ return arrArc[k].slice(0, -1)+' 1' }; k++  } ); 
                cloneElem.setAttribute('d', dr3);  
            }
                     
         }
         axisLine.classList.remove('selected') ; infoField.innerText ='Выбирите объекты'; n_click=0; element=null; 
      }
      else{ alert('Выбранный объект не является прямой'); }
    }
  } addPointsBind();

}
//ok.addEventListener('touchend', upOK); 
//ok.addEventListener('mouseup', upOK); 
//function upOK() { ok.style.background = 'rgb(30,120,30)'; }

//Точка пересечения двух отрезков
function intersecPoint(x1, y1, x2, y2, x3, y3, x4, y4){
  let x12 = x1 - x2;   let y12 = y1 - y2;  let y34 = y3 - y4;  let x34 = x3 - x4; 

  let xi = ((x1*y2 - x2*y1)*x34 - x12*(x3*y4 - x4*y3)) / (x12*y34 - x34*y12);
  let yi = ((x1*y2 - x2*y1)*y34 - y12*(x3*y4 - x4*y3)) / (x12*y34 - x34*y12);
  return  { xi:xi, yi:yi };
}
//Точки пересечения прямой и окружности
function intersecPointCircleLine(x1, y1, x2, y2, cx, cy, r){
  let b = x1 - x2;   
  if(b!==0){ 
    let a = y2 - y1; let c = x2*y1 - x1*y2;
    let A = 2*(a*a+b*b); let B = 2*(a*c + a*b*cy - b*b*cx); let C= c*c + 2*b*c*cy - b*b*(r*r-cx*cx-cy*cy);
    xi1 = (- B - Math.sqrt(B*B-2*A*C))/A ; yi1 = -(a*xi1+c)/b;
    xi2 = (- B + Math.sqrt(B*B-2*A*C))/A ; yi2 = -(a*xi2+c)/b;
  }
  else{ xi1 = x1; xi2 = x1; let dy = Math.sqrt(r*r - (cx-x1)*(cx-x1)); yi1 = cy+dy; yi2 = cy-dy; }
  return  { xi1:xi1, yi1:yi1, xi2:xi2, yi2:yi2 };
}
//Точки пересечения прямой и эллипса
function intersecPointEllipseLine(x1, y1, x2, y2, cx, cy, rx, ry){
  let b = x1 - x2;  
  if(b!==0){ 
    let a = y2 - y1; let c = x2*y1 - x1*y2;  let kx = 1/(rx*rx);  let ky = 1/(ry*ry);  let f = -1/b;
    let A = kx+ky*f*f*a*a; let B = 2*(a*c*f*f*ky - f*a*cy*ky - cx*kx); let C = f*f*c*c*ky - 2*f*c*cy*ky +cy*cy*ky + cx*cx*kx- 1;
    xi1 = (- B - Math.sqrt(B*B-4*A*C))/(2*A); yi1 = -(a*xi1+c)/b;
    xi2 = (- B + Math.sqrt(B*B-4*A*C))/(2*A); yi2 = -(a*xi2+c)/b;
  }
  else{ xi1 = x1; xi2 = x1;  yi1 = Math.sqrt( (1 - (x1-cx)*(x1-cx)/(rx*rx))*ry*ry )+cy; yi2=cy-yi1+cy;  }
  return  { xi1:xi1, yi1:yi1, xi2:xi2, yi2:yi2 };
}

//Круговой массив
function arrayCircle(x1, y1, x2, y2, n, deg){
  let rad = deg*Math.PI/180;  let arrayPointsCircle = [];
  let x21 = x2 - x1;   let y21 = y2 - y1;
  let ls = Math.sqrt(x21*x21 + y21*y21);
 
  let radStart;
  if(y1>y2){ radStart =   Math.atan(x21/y21);   }
  else if(y1<y2) { radStart = Math.PI + Math.atan(x21/y21);  } 
  else if(y1===y2&&x1>x2)  { radStart = 0.5*Math.PI ; } 
  else if(y1===y2&&x1<x2)  { radStart = -0.5*Math.PI ; } 
  else if(y1===y2&&x1===x2)  { radStart = 0; } 
  //else if(x1>x2&&y1>y2)  { radStart = Math.atan(x21/y21); } 
  for(let i=1; i<n; i++){ radi = rad*i - radStart; arrayPointsCircle.push( x1+ls*Math.sin(radi), y1-ls*Math.cos(radi) ); }
  return arrayPointsCircle;
 }

//Точка пересечения перпендикуляра к прямой
function perLine(x1, y1, x2, y2, x3, y3){
  let x21 = x2 - x1;   let y21 = y2 - y1;  let x31 = x3 - x1;  let y31 = y3 - y1; let xi; let yi;
  if(x21===0){ xi=x1; yi = y3; }
  else if(y21===0){ xi=x3; yi=y1; }
  else{ xi = (x1*y21*y21 + x3*x21*x21 + x21*y21*y31)/(x21*x21 + y21*y21);
  yi = (x21*(x3-xi)/y21) + y3; }
  let dx = x3-xi;  let dy = y3-yi; 
  let dl = Math.sqrt((xi-x3)*(xi-x3)+(yi-y3)*(yi-y3));
  return  { xi:xi, yi:yi, dx:dx, dy:dy, dl:dl };
}

function belongSegment(x1, y1, x2, y2, x3, y3){
  let x21 = x2 - x1;   let y21 = y2 - y1;  let x31 = x3 - x1;  let y31 = y3 - y1; let x32 = x3 - x2;  let y32 = y3 - y2; 
 Gh = +(x31*x31+y31*y31+ x32*x32+y32*y32+ 2*Math.sqrt((x31*x31+y31*y31)*(x32*x32+y32*y32)) - x21*x21-y21*y21).toFixed(5);
  if(Gh==0){return true} else{return false};
}

//Радиус дуги по трем точкам
function findCircle(x1, y1, x2, y2, x3, y3){
  let x12 = x1 - x2;  let x13 = x1 - x3;  let y12 = y1 - y2;  let y13 = y1 - y3;  let y31 = y3 - y1;  let y21 = y2 - y1;  let x31 = x3 - x1;  let x21 = x2 - x1;
  let sx13 = x1*x1 - x3*x3;  let sy13 = y1*y1 - y3*y3;  let sx21 = x2*x2 - x1*x1;  let sy21 = y2*y2 - y1*y1;

  let f = (sx13 * x12 + sy13 * x12 + sx21 * x13 + sy21 * x13) / (2 * (y31 * x12 - y21 * x13));
  let g = (sx13 * y12 + sy13 * y12 + sx21 * y13+ sy21 * y13) / (2 * (x31 * y12 - x21 * y13));

  let c = - x1*x1 - y1*y1 - 2*g*x1 - 2*f*y1;
  let r = Math.sqrt(g*g + f*f - c);
  return { r:r, h:-g, k:-f }
}

//Центр дуги по двум точкам и радиусу
function arcCenter(x1, y1, x2, y2, r){
  let x21 = x2 - x1;   let y21 = y2 - y1;  let f = x2*x2  + y2*y2 - x1*x1 - y1*y1;
  if(y21===0){
    cx1 = (x1+x2)*0.5; cx2 = cx1;
    let dl = Math.sqrt( r*r - x21*x21*0.25 );
    cy1 = y1 - dl; cy2 = y1 + dl;
  }
  else{
  let a = y21*y21 + x21*x21;
  let b = 2*y1*y21*x21 - 2*y21*y21*x1  - f*x21;
  let c = y21*y21*x1*x1 + y21*y21*y1*y1 - y1*y21*f  + 0.25*f*f - y21*y21*r*r;

  let d = Math.sqrt( b*b - 4*a*c ); 
  cx1 = (-b+d)/(2*a); cx2 = (-b-d)/(2*a); 
  cy1  = (0.5*f - cx1*x21)/y21; cy2  = (0.5*f - cx2*x21)/y21;
  }
  return  { cx1:cx1, cy1:cy1, cx2:cx2, cy2:cy2 }  

}

//Сопряжение отрезков
function conArc(x1, y1, x2, y2, x3, y3, x4, y4, r){
  
  let x12 = x1 - x2;   let y12 = y1 - y2;  let y34 = y3 - y4;  let x34 = x3 - x4; 

  let xi = ((x1*y2 - x2*y1)*x34 - x12*(x3*y4 - x4*y3)) / (x12*y34 - x34*y12);
  let yi = ((x1*y2 - x2*y1)*y34 - y12*(x3*y4 - x4*y3)) / (x12*y34 - x34*y12);
 
  let l1 = Math.sqrt((xi-x1)*(xi-x1)+(yi-y1)*(yi-y1));  let l2 = Math.sqrt((xi-x2)*(xi-x2)+(yi-y2)*(yi-y2));  
  let l3 = Math.sqrt((xi-x3)*(xi-x3)+(yi-y3)*(yi-y3)); let l4 = Math.sqrt((xi-x4)*(xi-x4)+(yi-y4)*(yi-y4));  
  
  let xc1;  let yc1;  let xc2; let yc2;
  if(l1>l2){  xc1=x1; yc1=y1; lc1=l1; } else { xc1=x2; yc1=y2;  lc1=l2; }
  if(l3>l4){  xc2=x3; yc2=y3; lc2=l3; } else { xc2=x4; yc2=y4; lc2 = l4; }

  let cosa = ((xc1-xi) * (xc2-xi) + (yc1-yi) * (yc2-yi)) /(lc1 * lc2);
  let lr = r/Math.sqrt((1 - cosa)/(1 + cosa));

  Fi = Math.acos(cosa)*180/Math.PI;
  let xr1 = (lr*(xc1 - xi)/lc1)+xi;  let yr1 = (lr*(yc1 - yi)/lc1)+yi; let xr2 =(lr*(xc2 - xi)/lc2)+xi; let yr2 = (lr*(yc2 - yi)/lc2)+yi;
  
   let sf;
  if(positionPoint(xi, yi, xc1, yc1, xc2, yc2) == 'left'){  sf=0; } else{ sf=1; }
    return  { xr1:xr1, yr1:yr1, xr2:xr2, yr2:yr2, xc1:xc1, yc1:yc1, xc2:xc2, yc2:yc2, sf:sf }  

}

//Положение точки относительно прямой
function positionPoint(x1, y1, x2, y2, x3, y3){
  D = ((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1)).toFixed(3);
  if(D == 0){ posPoint = 'online'; }  else if(D < 0){ posPoint = 'right'; }  else if(D > 0) {posPoint = 'left'; }
  return posPoint;
}



//Обработчик кнопок радио инструментов
for (let i = 0; i<objGraphType.length; i++) {
  objGraphType[i].addEventListener('change', function() {
  graphType = objGraphType[i].value.toString(); 
  n_click=0; element=null; infoField.innerText =''; dataField.style.display = 'none';
  switch (graphType) {
    case 'line': case 'rect': case 'arc': case 'resistor': case 'rectselect': case 'dimenline':
    infoField.innerText = 'Начальная точка'; break;
    case 'circle': infoField.innerText = 'Центр окружности';  break;
    case 'ellipse':  infoField.innerText = 'Центр эллипса'; break;
    case 'text':  infoField.innerText = 'Точка вставки'; break;
    case 'parline': case 'perline':  infoField.innerText = 'Базовый отрезок'; break;
    case 'conarc': case 'array-circle': case 'arrayline':  case 'mirror': case 'trimline': case 'displaceobj': case 'displacetolayer': case 'copyobj':
    infoField.innerText = 'Выбирите объекты';  break;
  }
  });
}

//Отрисовка svg элемента
function createElementSvg(type, arrAtributes){
  if(arrAtributes.length % 2 === 0){
    element = document.createElementNS('http://www.w3.org/2000/svg', type);
    for(let i=0; i<arrAtributes.length-1; i=i+2){  
      if(arrAtributes[i]==='stroke'){ 
        if(arrAtributes[i+1] != Layer.getAttribute('stroke') ) {  element.setAttribute(arrAtributes[i], arrAtributes[i+1]); }
 
      }
      else if(arrAtributes[i]==='stroke-width'){ 
        if(arrAtributes[i+1] != Layer.getAttribute('stroke-width')) {  element.setAttribute(arrAtributes[i], arrAtributes[i+1]);  }
      }
      else if(arrAtributes[i]==='stroke-linecap'){ 
        if(arrAtributes[i+1] != Layer.getAttribute('stroke-linecap')) { element.setAttribute(arrAtributes[i], arrAtributes[i+1]); }
      }
      else if(arrAtributes[i]==='fill'){ 
        if(arrAtributes[i+1] != Layer.getAttribute('fill') ) { element.setAttribute(arrAtributes[i], arrAtributes[i+1]); }
      }
      else{ element.setAttribute(arrAtributes[i], arrAtributes[i+1]); }
  }
    Layer.append(element); Layer.append('\n'); 
  }
  else{ alert('Не хватает атрибутов'); }
}
//Изменение атрибутов 
function setAttributes(obj, arrAtributes){
    for(let i=0; i<arrAtributes.length-1; i=i+2){ obj.setAttribute(arrAtributes[i], arrAtributes[i+1]); }
}
//Вывод сообщений
alertBlock = document.getElementById('alertBlock');
alertContent = alertBlock.firstElementChild.lastElementChild;
//Обработчик кнопки закрыть
alertBlock.firstElementChild.firstElementChild.addEventListener('touchstart', function(){alertBlock.style.display = 'none'; alertContent.innerHTML=''; });
window.alert = function (msg) { alertBlock.style.display = 'block'; alertBlock.firstElementChild.lastElementChild.append(msg);  }


//Сохранение файла
function saveFile(){
  if(fileName.value){
    let svgContent = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n\
    <!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n\
    <svg xmlns="http://www.w3.org/2000/svg" width="'+svg.clientWidth+'px" height="'+svg.clientHeight+'px" viewBox="0 0 '+svg.clientWidth+' '+svg.clientHeight+'"  preserveAspectRatio="none" style="background:'+svg.style.background+'">'+  svg.innerHTML.replace(/\n+/g, '\n') +' </svg>';
    blob = new Blob([svgContent], {type:"text/html"});
    let link = document.createElement('a');  link.setAttribute('href', URL.createObjectURL(blob));  link.setAttribute('download', fileName.value+'.svg');   link.click();
  }
  else{ alert('Задайте имя файла');  }
}

function saveFileDisk(){ 
  if(fileName.value){
    let svgContent = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n\
    <!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n\
    <svg xmlns="http://www.w3.org/2000/svg" width="'+svg.clientWidth+'px" height="'+svg.clientHeight+'px" viewBox="0 0 '+svg.clientWidth+' '+svg.clientHeight+'"  preserveAspectRatio="none" style="background:'+svg.style.background+'">'+  svg.innerHTML.replace(/\n+/g, '\n') +' </svg>';
    blob = new Blob([svgContent], {type:"text/html"});

    let reqURL = new XMLHttpRequest();
    reqURL.open('GET', 'https://cloud-api.yandex.net/v1/disk/resources/upload?path='+encodeURI(fileName.value+'.svg')+'&overwrite=true&fields=');
    reqURL.setRequestHeader('Authorization','OAuth y0__xCUqMlcGLvDLCC3pPCiFDCn6pr3B7W_HDXWOmthH181gOOK3SFFZWgo');
    reqURL.setRequestHeader('Content-type','application/x-www-form-urlencoded');
    reqURL.send();
    reqURL.onerror = function() { alert('Ошибка соединения'); }
    reqURL.onload = function() {
      if (reqURL.status != 200) {
        //Обработка ошибки
        alert( 'Ошибка запроса: ' + reqURL.status);
      }
      else{ 
        jsonParse = JSON.parse(reqURL.response);
        let reqSave = new XMLHttpRequest();
        reqSave.open('PUT', jsonParse.href);
        reqSave.setRequestHeader('Content-type','application/x-www-form-urlencoded');
        reqSave.send(blob);
        reqSave.onerror = function() { alert('Ошибка соединения'); }
        reqSave.onload = function() {
          switch (reqSave.status) {
            case 201:  alert( 'Файл загружен успешно' ); break;
            case 202:  alert( 'Файл принят сервером, но еще не был перенесен непосредственно в Яндекс Диск' ); break;   
            case 412:  alert( 'При дозагрузке файла был передан неверный диапазон в заголовке Content-Range' ); break;
            case 413:  alert( 'Размер файла больше допустимого' ); break;
            case 500:  alert( 'Ошибка сервера' ); break;
            case 503:  alert( 'Ошибка сервера' ); break;
            case 507:  alert( 'Для загрузки файла не хватает места на Диске' ); break;
          }
        }
      }
    }  
  }
  else{
    alert('Задайте имя файла');
  }
}

//Открыть файл
function openFile(input){
  let file = input.files[0]; fileName.value = file.name.slice(0, -4);  fileType = file.type;  let reader = new FileReader(); reader.readAsText(file);
  reader.onload = function(){ 
    svg.remove();
    main.insertAdjacentHTML('beforeend', reader.result);     

    svg = main.querySelector('svg');
    svg.id = 'svg'; svg.style.zIndex = '3'; svg.style.display = 'block'; svg.style.margin = '0px auto 0 auto';
    rectgridmark = svg.querySelector('rect[fill="url(#gridmark)"]');
    if(rectgridmark){ rectgridmark.style.display = 'none'; }
    //проверка на наличие слоев в документе
    let layers = svg.querySelectorAll('[id^="layer"]');
    //очистка списка слоев
     let buttonLayer = document.querySelector('input[name="createlayer"]'); 
    let elemLayers = buttonLayer.parentElement.children;
    for(let i=0; elemLayers.length>1; i++){ elemLayers[0].remove(); }

    if(layers.length!=0){
      
      for(let i=0; i<layers.length; i++){ 
        let layerid = layers[i].getAttribute('id'); 
        let layername = layers[i].getAttribute('layername'); 
        if(!layername){ layername = layerid;  } 

        let newListLayer =  '<div><label><input type="radio" name="layerselect" value="'+layerid+'" onchange="changeLayerSelect(this)" checked><span>'+layername+'</span></label><input type="button" name="setlayer" onclick="setLayer(this)"><label><input type="checkbox" onchange="visLayer(this)" value="'+layerid+'" checked><span></span></label></div>';
        buttonLayer.insertAdjacentHTML('beforebegin', newListLayer);
      } 
      Layer = document.getElementById('layer_0'); 
    }
    else{ 
      let newListLayer =  '<div><label><input type="radio" name="layerselect" value="layer_0" onchange="changeLayerSelect(this)" checked><span>Основной</span></label><input type="button" name="setlayer" onclick="setLayer(this)"><label><input type="checkbox" onchange="visLayer(this)" value="layer_0" checked><span></span></label></div>';
      buttonLayer.insertAdjacentHTML('beforebegin', newListLayer);

      let element = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      element.setAttribute('id', 'layer_0');  element.setAttribute('stroke', colorStroke);  element.setAttribute('stroke-width', widthStroke); 
      element.setAttribute('fill', 'none'); element.setAttribute('stroke-linecap', 'round'); element.setAttribute('layername', 'Основной');
      element.append('\n');
      svg.append(element); svg.append('\n'); 
      let  target = svg.querySelectorAll('*');
      Layer = document.getElementById('layer_0'); 
      for(let i=0; i<target.length; i++){ 
        if (target[i].tagName === 'line' || target[i].tagName === 'circle'  || target[i].tagName === 'path'  || target[i].tagName === 'ellipse' || target[i].tagName === 'text' ){
         Layer.append(target[i]); Layer.append('\n');
        }
      }
    }
    //обновление списка слоев
    layerSelect = document.querySelectorAll('input[name="layerselect"]');   
    document.querySelector('input[name="layerselect"][value="layer_0"]').checked = true;
    startSvg();  
  
  }
}

function pasteImg(input) {
  let elemImg = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  let file = input.files[0];
  let reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = function(){ 
    elemImg.setAttribute('x', 0); elemImg.setAttribute('y', 0);  elemImg.setAttribute('width', '100%'); elemImg.setAttribute('href', reader.result);  
    rectgridmark.before(elemImg); rectgridmark.before('\n');   };
  };
