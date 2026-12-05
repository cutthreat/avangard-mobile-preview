function jsCalc(){

   nval=parseFloat(document.getElementById('val').value);
	document.getElementById('val').value=nval;
	if(nval<=0 || isNaN(nval)){
		alert('Укажите валюту');
		return;
	}

	nPrice=parseFloat(document.getElementById('ps').value);
	document.getElementById('ps').value=nPrice;
	if(nPrice<=0 || isNaN(nPrice)){
		alert('Введите полную стоимость автомобиля');
		return;
	}
	nAP=parseFloat(document.getElementById('app').value);
//	nAP+=0;
	document.getElementById('app').value=nAP.toFixed(0);
	if(nAP<0 || nAP>40 || isNaN(nAP)){
		alert('Авансовый платеж от 0 до 40 %');
		return;
	}

	nSL=parseFloat(document.getElementById('sl').value);
	nSL=nSL.toFixed(0);
	if(nSL<1 || nSL>36 || isNaN(nSL)){
		alert('Максимальный срок лизингда 36 месяцев');
		return;
	}
	nVSP=parseFloat(document.getElementById('vsp').value);
	nVSP=nVSP.toFixed(0);
	if(nVSP<0 || nVSP>25 || isNaN(nVSP)){
		alert('Значение выкупной стоимости от 1 до 25 %');
		return;
	}	
	
if (nval == 1)  
{
nAPS=(nAP*nPrice/100);
	
	zm=0.16/12;
	
	zs=zm+1;
		
	nVSS=nPrice*nVSP/100;
	
	m=nPrice-nAPS-nVSS;
		
	z = Math.pow(zs, nSL);
	
	k=((zm*z)/(z - 1))*m; 
	
	x=nVSS*zm*nSL;
	
	nSLP=k+(x/nSL);

};

	
	if (nval == 2)  
{
nAPS=(nAP*nPrice/100);
	
	zm=0.30/12;
	
	zs=zm+1;
		
	nVSS=nPrice*nVSP/100;
	
	m=nPrice-nAPS-nVSS;
		
	z = Math.pow(zs, nSL);
	
	k=((zm*z)/(z - 1))*m; 
	
	x=nVSS*zm*nSL;
	
	nSLP=k+(x/nSL);

};

if (nval == 3)  
{
nAPS=(nAP*nPrice/100);
	
	zm=0.16/12;
	
	zs=zm+1;
		
	nVSS=nPrice*nVSP/100;
	
	m=nPrice-nAPS-nVSS;
		
	z = Math.pow(zs, nSL);
	
	k=((zm*z)/(z - 1))*m; 
	
	x=nVSS*zm*nSL;
	
	nSLP=k+(x/nSL);

};

if (nval == 4)  
{
nAPS=(nAP*nPrice/100);
	
	zm=0.025;
	
	zs=zm+1;
		
	nVSS=nPrice*nVSP/100;
	
	m=nPrice-nAPS-nVSS;
		
	z = Math.pow(zs, nSL);
	
	k=((zm*z)/(z - 1))*m; 
	
	x=nVSS*zm*nSL;
	
	nSLP=k+(x/nSL);

};
	

	
//alert(nVZM+' '+nSost+' '+nPR+' '+nPF+' '+nPl1+' '+nPl2+' '+nPl+' '+nVSS+' '+nSL+' '+nSLP);
	document.getElementById('aps').value=nAPS.toFixed(0);
	document.getElementById('vss').value=nVSS.toFixed(0);
	document.getElementById('slp').value=nSLP.toFixed(2);
	
}