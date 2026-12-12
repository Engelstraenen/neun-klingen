blurSamples=function(){return 1};
drawScene=function(c,t){T=t;T0=t;MOONS=[];sky(c,'#120c0b','#030303');moon(c,t,150,1720,170);rainL(c,.6);const lp=[1720,170];
 fig(c,a=>mao(a,240,1000,700,t,{ph:t*5,ring:.5}),{lp});fig(c,a=>jiangshi(a,560,1000,640,t,{ph:0}),{lp});fig(c,a=>jiangshi(a,780,1000,640,t,{ph:1,noTal:1,eyes:1}),{lp});
 fig(c,a=>shenYe(a,rigFK(pose('guard',1060,1000-.46*700,1),700),t,{glow:1,drawn:1}),{lp});
 fig(c,a=>asn(a,rigFK(pose('crouch',1380,1000-.46*620,-1),620),t,{stitch:1}),{lp});
 fig(c,a=>xiaoLing(a,1620,1000,640,t,{eyes:0}),{lp,rimA:.3,shade:.35,tex:.15});fig(c,a=>huJiuwei(a,1830,1000,600,t,{}),{lp});lb(c)};
