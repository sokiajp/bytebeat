
BPM=240

function _cT(t) {
	sT=t*BPM/60
}

function wG(type,m) {
	switch (type) {
		case 'sin':
			return sin(m*2*PI)
			break;
		case 'squ':
			return (4*m&2)-1
			break;
		case 'tri':
			return abs(m%1-.5)*4-1
			break;
		case 'saw':
			return (m%1)*2-1
			break;
		case 'rand':
			return random()*2-1;
			break;
		case 'wavtabl1':
			return 'blank'
		case 'wavtabl2':
			return 'blank'
		case 'wavtabl3':
			return 'blank'
	}
}
function noteToHz(n,temparent=12) {
	return 440*2**(n/temparent)
}

function bitcrush(inp,amt) {
	return trunc(inp/(amt+1)*128)*(amt+1)/128
}

function createFilter(t) {
t?0:z1=[],
callCount=0,
lpf=lowPassFilter=(a,c)=>(
	call=callCount++,
	z1[call]??=0,
	z1[call]+=(a-z1[call])*c
),
hpf=highPassFilter=(a,c)=>a-lpf(a,c),
bpf=bandPassFilter=(a,hc, lc)=>hpf(lpf(a,lc), hc),
nf=notchFilter=(a,lc, hc)=>(hpf(a, hc)+lpf(a,lc))/1.75,
lbf=lowBoostFilter=(a,c,v)=>a+lpf(a,c)*v,
hbf=highBoostFilter=(a,c,v)=>a+hpf(a,c)*v
}

function thr(mess) {
	throw mess
}

function ins(t,sT) {
return sT<0?0:bitcrush(wG('saw',t*noteToHz([7,12,7,15,7,12,7,17,7,12,7,19,7,12,7,22,/**/8,12,8,15,8,12,8,17,8,12,8,19,8,12,8,22][sT&31]-2.45)/3),31)*(1-sT%1/1.5)
}
function s(t) {
return (ins(t,sT)+ins(t,sT-1.5)/2+(hpf(wG('rand'),.7)*80**(1-sT%1)/20)*(bar>15)+lpf(wG('saw',t*noteToHz([7,8][sT/16&1]-2.45)/1.5)+wG('saw',t*noteToHz([7,8][sT/16&1]-2.45)/3),(1-sT/2%1)/2)/5*(bar>15)/8)*(bar<16?1:9**[sT*2%1,1,1,1][sT*2&3]/9)+wG('tri',t*noteToHz([7,8][sT/16&1]-2.45)/12)*(sT&1)*(bar<15||bar>15)*(bar>3)+wG('sin',40*sqrt(sT/2%1))*(bar>15)*8**(1-sT/2%1)/8+hpf(lpf(wG('rand'),.1),(sT/2%1)/8)*(bar>7)*(bar<15||bar>15)*(sT/2&1)*80**(1-sT/4%1)/2+wG('rand')*(bar>14)*(bar<16)*80**(sT/8%1)/80+(min(max(lpf(sin(t*40*(sT*64&sT>>1)*PI&-sT*64>>sT*64)*tan(t*440)*sin(t*PI*790*2),.1)/(t*8%1),-1),1)/8+lpf(wG('rand'),.05)/2)*(bar>15)
}
return function(t) {
	_cT(t)
	createFilter(t)
	bar=sT/8|0
	return [s(t),s(t)]
}