// Esquema do datapath single-cycle e passos do multicycle, por instrução.
const DP = (() => {
const I = { 'tipo R':'add $t0, $t1, $t2', lw:'lw $t0, 8($s0)', sw:'sw $t0, 8($s0)', beq:'beq $t0, $t1, L', addi:'addi $t0, $t1, 5', j:'j L' };
const SN = ['RegDst','ALUSrc','MemtoReg','RegWrite','MemRead','MemWrite','Branch','Jump','ALUOp'];
const SV = { 'tipo R':['1','0','0','1','0','0','0','0','10'], lw:['0','1','1','1','1','0','0','0','00'], sw:['x','1','x','0','0','1','0','0','00'], beq:['x','0','x','0','0','0','1','0','01'], addi:['0','1','0','1','0','0','0','0','00'], j:['x','x','x','0','0','0','x','1','xx'] };
const TX = { 'tipo R':'Lê dois registos, a ALU faz a conta e o resultado volta ao banco de registos.', lw:'A ALU soma a base com o imediato, a memória devolve o valor e ele é escrito no registo. É o caminho mais comprido.', sw:'A ALU calcula o endereço e o segundo registo vai para a memória. Não escreve em nenhum registo.', beq:'A ALU subtrai. Se der zero, o PC passa a ser PC + 4 + imediato × 4.', addi:'Como o tipo R, mas a segunda entrada da ALU é o imediato.', j:'Só muda o PC: 4 bits de cima de PC + 4, os 26 bits da instrução e 00.' };
const all = Object.keys(I), no = (...x) => all.filter(i => !x.includes(i));
// [caminho, instruções que o usam]
const WI = [['M50 195H80',all],['M65 195V60H100',all],['M150 60H640',all],['M170 195H240',no('j')],['M170 195H205V320H262',no('tipo R','j')],['M350 175H440',no('j')],['M350 220H392',['tipo R','beq']],
 ['M350 220H370V285H545V230H570',['sw']],['M338 320H380V240H392',['lw','sw','addi']],['M338 320H425V105H450',['beq']],['M500 90H640',['beq']],['M412 230H440',no('j')],['M510 195H570',['lw','sw']],
 ['M510 195H530V135H680V185H692',['tipo R','addi']],['M660 205H692',['lw']],['M712 195H735V365H225V245H240',['tipo R','lw','addi']],['M170 195H185V25H650V45',['j']],['M660 75H748V385H20V195H25',all],['M475 150V125H650V105',['beq']]];
const BX = [[25,170,25,50,'PC'],[80,150,90,90,'Memória de|instruções'],[100,45,50,30,'+4'],[240,150,110,120,'Registos'],[262,300,76,40,'Extensão|de sinal'],[392,210,20,40,''],[440,150,70,90,'ALU'],[450,75,50,40,'+'],[570,150,90,100,'Memória|de dados'],[692,170,20,50,''],[640,45,20,60,'']];
const svg = k => `<div class="scroll dp"><svg viewBox="0 0 760 395" role="img" aria-label="Caminho de ${k} no datapath single-cycle. ${TX[k]}">${[0,1].map(on => WI.filter(w => w[1].includes(k) == on).map(w => `<path d="${w[0]}" class="${on ? 'on' : ''}"/>`).join('')).join('')}${BX.map(([x,y,w,h,t]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w === 20 ? 10 : 6}"/>${t ? `<text x="${x+w/2}" y="${y+h/2+(t.includes('|') ? -3 : 5)}">${t.split('|').map((l,i) => `<tspan x="${x+w/2}" dy="${i ? 16 : 0}">${l}</tspan>`).join('')}</text>` : ''}`).join('')}</svg></div>`;
const F = ['Fetch','IR = M[PC]; PC = PC + 4','IRWrite, PCWrite, IorD=0, ALUSrcA=0, ALUSrcB=01, ALUOp=00, PCSrc=00'], D = ['Decode','A = R[rs]; B = R[rt]; ALUOut = PC + imm × 4','ALUSrcA=0, ALUSrcB=11, ALUOp=00'], A = ['MemAdr','ALUOut = A + imm','ALUSrcA=1, ALUSrcB=10, ALUOp=00'];
const MC = { 'tipo R':[F,D,['Execute','ALUOut = A op B','ALUSrcA=1, ALUSrcB=00, ALUOp=10'],['ALU Writeback','R[rd] = ALUOut','RegDst=1, MemtoReg=0, RegWrite']], lw:[F,D,A,['MemRead','MDR = M[ALUOut]','IorD=1, MemRead'],['Mem Writeback','R[rt] = MDR','RegDst=0, MemtoReg=1, RegWrite']], sw:[F,D,A,['MemWrite','M[ALUOut] = B','IorD=1, MemWrite']],
 beq:[F,D,['Branch','se A = B, PC = ALUOut','ALUSrcA=1, ALUSrcB=00, ALUOp=01, PCSrc=01, Branch']], addi:[F,D,['ADDI Execute','ALUOut = A + imm','ALUSrcA=1, ALUSrcB=10, ALUOp=00'],['ADDI Writeback','R[rt] = ALUOut','RegDst=0, MemtoReg=0, RegWrite']], j:[F,D,['Jump','PC = destino do j','PCSrc=10, PCWrite']] };
const pick = k => `<div class="tabs">${all.map(i => `<button data-dp="${i}" aria-pressed="${i === k}">${i}</button>`).join('')}</div><p><code>${I[k]}</code></p>`;
return { SV, SN, MC, all,
 sc:k => `${pick(k)}<p>${TX[k]}</p>${svg(k)}<dl class="sig">${SN.map((n,i) => `<div><dt>${n}</dt><dd>${SV[k][i]}</dd></div>`).join('')}</dl>`,
 mc:k => `${pick(k)}<p>${MC[k].length} ciclos.</p><ol class="list">${MC[k].map(([n,t,s],i) => `<li><div class="line"><span class="mut">Ciclo ${i+1}</span><div><b>${n}</b> <code>${t}</code><span class="small mut">${s}</span></div></div></li>`).join('')}</ol>` };
})();
if (typeof module !== 'undefined') module.exports = { DP };
