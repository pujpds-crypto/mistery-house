const ROOMS=[
 {name:"현관",en:"Foyer",asset:"foyer",icon:"🕰️",story:"문이 스스로 잠기고 액자가 흔들린다. 오래된 시계가 이상한 시각을 가리키고 있다.",spots:[[31,58],[17,24],[46,31],[14,74],[76,48]],objects:["편지","초상화","괘종시계","계단","도서실 문"],icons:["✉","▣","◷","↗","🔒"]},
 {name:"도서실",en:"Library",asset:"library",icon:"📚",story:"책 한 권이 소리 없이 떨어졌다. 책장 사이에서 누군가의 속삭임이 들린다.",spots:[[66,65],[25,36],[38,19],[39,79],[83,76]],objects:["기록 카드","책장","책 정리대","서랍 암호","주방 문"],icons:["▤","📖","▥","🔐","🔒"]},
 {name:"주방",en:"Kitchen",asset:"kitchen",icon:"🫖",story:"빈 식탁 위에서 컵과 접시가 저절로 움직인다. 누군가 차를 기다리는 것 같다.",spots:[[34,70],[79,43],[55,65],[32,22],[87,80]],objects:["차림표","찬장","식탁","움직이는 식기","영수증 자물쇠"],icons:["✉","🧺","☕","✧","🔐"]},
 {name:"음악실",en:"Music Room",asset:"music",icon:"🎹",story:"아무도 없는 피아노에서 짧은 소리가 난다. 거울 속 희미한 형체가 모습을 드러낸다.",spots:[[61,50],[84,45],[26,71],[22,24],[81,82]],objects:["악보","축음기","피아노","거울","다락방 문"],icons:["♪","◉","♫","◈","🔒"]},
 {name:"다락방",en:"Attic",asset:"attic",icon:"🗝️",story:"마지막 기억이 이곳에 있다. 다락방의 유령은 너희가 모은 단서를 기다리고 있다.",spots:[[31,42],[68,72],[82,27],[33,68],[83,85]],objects:["일기","상자 사이 길","유령의 속삭임","마지막 자물쇠","현관 열쇠"],icons:["▤","↗","✧","🔐","🗝"]}
];
const MODES={easy:{name:"EASY",ko:"탐정 입문",desc:"짧은 문장 · 직관적인 단서 · 듣기 대본 제공"},normal:{name:"NORMAL",ko:"미스터리 탐정",desc:"여러 단서 비교 · 시간/가격 계산 · 듣기 추리"},hard:{name:"HARD",ko:"수석 탐정",desc:"복합 조건 · 다단계 경로 · 고유 암호 변환"}};
const CUPS=["⭐ Star","🌙 Moon","☀ Sun","☁ Cloud"], COLORS=["Red","Blue","Green","Yellow"], KEYNUM={Red:1,Blue:2,Green:3,Yellow:4};
const GOODS={
 easy:[["Milk",2000,"🥛"],["Bread",3000,"🍞"],["Juice",2500,"🧃"],["Cake",4000,"🍰"],["Tea",1500,"☕"]],
 normal:[["Milk",1600,"🥛"],["Tea",1800,"☕"],["Cookies",2200,"🍪"],["Cake",3500,"🍰"],["Juice",2800,"🧃"]],
 hard:[["Tea",1600,"☕"],["Milk",1200,"🥛"],["Orange juice",2500,"🧃"],["Apple juice",3500,"🧃"],["Cake",3200,"🍰"],["Cookies",2000,"🍪"]]
};
const MAPS={
 easy:[{n:4,start:13,path:[9,5,6],blocked:[3,7,11],prompt:"Start at the blue flag. Move two squares up. Move one square right."},{n:4,start:12,path:[8,9,10,6],blocked:[1,5,11,15],prompt:"Start at the blue flag. Move one square up. Move two squares right. Move one square up."}],
 normal:[{n:5,start:21,path:[16,11,12,13,8],blocked:[5,6,10,14,17,19],prompt:"Go up two squares. Move two squares right. Go up one square. Do not touch the boxes."},{n:5,start:20,path:[15,10,11,12,7,8],blocked:[1,5,6,13,16,18,23],prompt:"Move two squares up. Move two squares right. Move one square up. Move one square right."}],
 hard:[{n:6,start:31,path:[25,19,20,21,15,9,8,7],blocked:[0,4,10,14,16,22,24,26,32,35],prompt:"Move two squares up. Move two squares right. Move two squares up. Move two squares left. Avoid the boxes."},{n:6,start:30,path:[24,18,19,20,21,15,9,10,11],blocked:[0,3,5,7,8,14,16,22,25,26,32],prompt:"Read the diary for your first moves. Then move two squares up and two squares right. Avoid the boxes."}]
};
const MEMORIES=[4,9,14,19,21];
const HARD_RULES=["Add 2","Subtract 1","Add 3","Keep the digit","Subtract the digit from 9"];
const ROOM_NAMES=ROOMS.map(r=>r.en);
const mk=(type,prompt,opts,answer,item,clue,success,hints,extra={})=>({type,prompt,opts,answer,item,clue,success,hints,...extra});
const read=(p,item,success)=>mk("read",p,[],null,item,p,success,["기록을 읽고 가방에 보관하자."]);
const pick=(p,opts,a,item,clue,success,hints)=>mk("pick",p,opts,a,item,clue,success,hints);
const input=(p,a,item,clue,success,hints,len=4)=>mk("input",p,[],String(a),item,clue,success,hints,{len});
const order=(p,opts,a,item,clue,success,hints)=>mk("order",p,opts,a,item,clue,success,hints);
const use=(p,a,item,clue,success,hints)=>mk("use",p,[],a,item,clue,success,hints);
const match=(p,people,opts,a,item,clue,success,hints)=>mk("match",p,opts,a,item,clue,success,hints,{people});
const shop=(p,a,item,clue,success,hints,budget)=>mk("shop",p,[],a,item,clue,success,hints,{budget});
const route=(map,item,clue,success)=>mk("map",map.prompt,[],map.path,item,clue,success,["파란 깃발에서 시작해서 한 칸씩 이동해 보자.","up=위, down=아래, right=오른쪽, left=왼쪽. 상자는 지나갈 수 없어.","문장 속 숫자만큼 한 칸씩 이동하자. HARD 다락방은 먼저 일기의 길 안내를 이어서 읽자."],{map});
const listen=(p,script,opts,a,item,clue,success,hints)=>mk("listen",p,opts,a,item,clue,success,hints,{script});
const keys=(p,a,item,clue,success,hints)=>mk("keys",p,COLORS,a,item,clue,success,hints);
const H={
 foyer:["편지와 초상화의 특징을 모두 비교하자.","has=가지고 있다, wears=입고 있다, likes=좋아한다.","모든 조건이 맞는 인물 한 명을 찾아보자."],
 time:["초상화 뒤의 기록을 다시 보자.","after=~뒤에, slow=느리게 가는, HHMM=시 두 자리와 분 두 자리.","실제 시각을 먼저 계산한 후 시계가 느린 만큼 빼 보자."],
 book:["기록 카드와 책의 제목, 페이지를 비교하자.","more than=~보다 많은, fewer than=~보다 적은.","관심 분야와 페이지 조건을 동시에 만족하는 책을 찾자."],
 shelf:["책 정리 방법을 읽자.","before=~전에, after=~후에, first=첫 번째.","가장 먼저 올 색부터 정하고 나머지의 앞뒤 관계를 비교하자."],
 drawer:["책 번호와 책 정리 기록을 함께 보자.","double=두 배, add=더하다.","책 번호를 가져와 지시된 계산을 하자."],
 shop:["차림표의 개수와 예산을 확인하자.","at least=적어도, keep=남기다.","필요한 것만 담고 남은 돈 조건까지 맞추자."],
 table:["손님 이름과 컵에 적힌 그림·색을 연결하자.","not=아닌, next to=바로 옆.","확실히 정해진 컵부터 지정하고 남은 컵을 비교하자."],
 audio:["속삭임을 여러 번 들어 보자.","first=맨 처음, before=앞에, after=뒤에.","처음과 마지막을 먼저 정하고 가운데 순서를 비교하자."],
 key:["악보와 축음기 기록을 다시 확인하자.","reverse=거꾸로, second=두 번째, fourth=네 번째.","들은 색의 순서를 적어 두고 피아노 지시문에 맞게 바꾸자."],
 mirror:["악보에 색마다 정해진 숫자가 있다.","first=첫 번째, last=마지막, third=세 번째, fifth=다섯 번째.","실제로 누른 피아노 색을 찾아 숫자로 바꾸자."],
 use:["가방에서 관련된 아이템을 찾아보자.","use=사용하다, both=둘 다.","문장에 이름이 나온 아이템만 정확히 선택하자."]
};
function buildTasks(mode){
 let t=[],e=mode==="easy",n=mode==="normal",h=mode==="hard";
 // Foyer
 t.push(read(e?"Find the girl with long hair. She likes music.":n?"Find the girl with glasses. She likes music. She wears a blue scarf.":"Find the girl with short hair. She wears glasses. She does not like music. She wants to be a cook.","현관 편지","바닥의 편지가 스스로 펼쳐졌다. 초상화의 인물을 찾아보자."));
 let prof=e?[["Mira","Long hair · Music"],["Nora","Short hair · Music"],["Ella","Long hair · Soccer"]]:n?[["Nora","Glasses · Music · Red scarf"],["Mira","Glasses · Music · Blue scarf"],["Ella","No glasses · Music · Blue scarf"],["Leo","Glasses · Soccer · Blue scarf"]]:[["Mira","Short hair · Glasses · Music · Singer"],["Ella","Long hair · Glasses · Soccer · Cook"],["Leo","Short hair · No glasses · Soccer · Cook"],["Nora","Short hair · Glasses · Soccer · Cook"]];
 let portrait=e?"Mira came home at five.":n?"Mira came home at 7:30. The clock was 15 minutes slow.":"Mia came home at 6:45. Nora came home 20 minutes after Mia. The clock was 10 minutes slow.";
 t.push(pick("Which portrait matches the letter?",prof,e?0:n?1:3,"초상화 기록",portrait,"초상화가 기울어지며 뒤에서 시간 기록이 떨어졌다.",H.foyer));
 t.push(input(e?"What time did Mira come home? Enter four digits (HHMM).":n?"What time did the slow clock show when Mira came home? Enter HHMM.":"What time did the slow clock show when Nora came home? Enter HHMM.",e?"0500":n?"0715":"0655","시계 열쇠","A small key from the clock.","시계추가 멈췄다. 시계 밑에서 작은 열쇠가 나타났다.",H.time));
 t.push(route(MAPS[mode][0],"계단 경로","The way to the library.","검은 바닥 타일 사이로 안전한 길을 찾았다."));
 t.push(use("Use the clock key and the stair route to open the library.",[2,3],"현관 기억 조각","Foyer memory restored.","현관의 액자가 제자리로 돌아갔다. 도서실 문이 열린다.",H.use));
 // Library
 let catalog=e?"Mira likes dogs. Find a book about dogs.":n?"Mira wants to be a pilot. Find the book about airplanes. It has more than 20 pages.":"Mira wants to be a pilot. Find a book about her future job. It has more than 20 pages and fewer than 30 pages.";
 t.push(read(catalog,"도서 카드","책상 위 기록 카드가 바람도 없이 펼쳐졌다."));
 let books=e?[["Cats","Number 12"],["Dogs","Number 24"],["Birds","Number 16"]]:n?[["Airplanes","18 pages · No. 15"],["Cooking","28 pages · No. 33"],["Airplanes","32 pages · No. 27"],["Soccer","40 pages · No. 60"]]:[["Airplanes","18 pages · No. 12"],["Cooking","26 pages · No. 28"],["Airplanes","26 pages · No. 37"],["Airplanes","40 pages · No. 54"],["The Sea","24 pages · No. 43"]];
 let bnum=e?24:n?27:37;
 t.push(pick("Find the right book.",books,e?1:2,"책 번호","Book number: "+bnum+".","선택한 책이 스스로 공중에 떠오르며 번호가 빛난다.",H.book));
 let shelf=e?"Put the books in this order: blue, red, green.":n?"Put yellow first. Red is after blue. Green is last.":"Put yellow first. Red is before blue. Green is after blue.";
 let shelfOpts=e?["Red","Green","Blue"]:["Green","Red","Yellow","Blue"];
 let shelfAns=e?[2,0,1]:n?[2,3,1,0]:[2,1,3,0];
 t.push(order(shelf,shelfOpts,shelfAns,"책 정리 기록",e?"Use the book number.":n?"Add 10 to the book number.":"There are four books on the shelf.\nDouble the book number and add the number of books on the shelf.","책들이 책장 위로 날아가 순서대로 놓였다.",H.shelf));
 t.push(input("Read the book number and the shelf record. What is the drawer code?",e?24:n?37:78,"서랍 열쇠","A key from the secret drawer.","서랍이 덜컥 열렸다. 안에는 작은 열쇠가 있다.",h?["책 번호와 가방의 책 정리 기록을 함께 보자.","the book number=책 번호, the number of books=책의 개수.","책 번호를 두 배로 하고, 책 정리 기록에 적힌 책의 개수를 더하자."]:H.drawer,3));
 t.push(use("Use the book number record and the drawer key.",[6,8],"도서실 기억 조각","Library memory restored.","책장 뒤 숨은 문이 천천히 열렸다.",H.use));
 // Kitchen
 let menu=e?"Buy one milk and one bread. You have 8,000 won.":n?"Buy two cups of tea and one bag of cookies. You have 7,000 won. Keep at least 1,000 won.":"Buy two cups of tea, one cake and one cold juice. You have 10,000 won. Keep at least 1,000 won.";
 t.push(read(menu,"차림표","유령이 부탁한 차림표가 식탁에 남아 있다."));
 let price=e?5000:n?5800:8900;
 t.push(shop("Choose the food and drinks in the note. Check the total price.",e?[1,1,0,0,0]:n?[0,2,1,0,0]:[2,0,1,0,1,0],"구매 영수증","Total: "+price.toLocaleString("en-US")+" won.","찬장에서 필요한 음식들이 식탁 위로 이동했다.",H.shop,e?8000:n?7000:10000));
 let people=e?["Mira","Leo","Nora"]:["Mira","Leo","Nora","Ella"];
 let table=e?"Mira wants the Star cup. Leo wants the Moon cup. Nora wants the Sun cup.":n?"Mira wants the Moon cup. Leo wants the Sun cup. Nora wants the Cloud cup. Ella wants the Star cup.":"The cups are on the shelf from left to right: Star, Moon, Sun, Cloud. Nora wants the Star cup. Ella wants the Cloud cup. Mira does not want the Sun cup. Leo wants the cup next to Mira's, on its right.";
 t.push(match(table,people,e?CUPS.slice(0,3):CUPS,e?[0,1,2]:n?[1,2,3,0]:[1,2,0,3],"식탁 기록","The cups are ready.","컵들이 제자리에서 가볍게 떨리다가 멈췄다.",H.table));
 let dish=e?["Cup","Spoon","Plate"]:["Bell","Cup","Plate","Spoon"];
 let dishScript=e?"Cup. Spoon. Plate.":n?"First, spoon. Next, bell. Then, plate. Last, cup.":"The bell moves first. The spoon moves before the cup. The plate moves after the cup.";
 let dishAns=e?[0,1,2]:n?[3,0,2,1]:[0,3,1,2];
 t.push(listen("Listen to the whisper. Put the moving objects back in order.",dishScript,dish,dishAns,"식기 기록","The moving dishes are back in place.","공중에 떠 있던 식기들이 하나씩 내려앉았다.",H.audio));
 t.push(input("Read the receipt. Enter the total price in won.",price,"주방 기억 조각","Kitchen memory restored.","촛불이 다시 밝아지고 음악실 문이 열렸다.",["가방에서 구매 영수증을 찾자.","total price=전체 가격.","영수증의 가격 숫자만 입력하자."],5));
 // Music
 t.push(read("Red = 1. Blue = 2. Green = 3. Yellow = 4. Remember these numbers.","색과 음의 악보","피아노 옆 낡은 악보에 색깔과 숫자가 적혀 있다."));
 let seq=e?["Red","Blue","Green"]:n?["Yellow","Red","Blue","Green"]:["Blue","Yellow","Red","Green"];
 t.push(listen("Listen to the colors. Touch the keys in the order you hear.",seq.join(". ")+".",COLORS,seq.map(v=>COLORS.indexOf(v)),"축음기 기록","Heard colors: "+seq.join(" → ")+".","축음기에서 오래된 기억의 목소리가 흘러나왔다.",H.audio));
 let keyseq=e?seq:n?[...seq].reverse():[seq[1],seq[0],seq[3],seq[2],seq[1]];
 let keyprompt=e?"Play the colors in the same order as the gramophone.":n?"Play the colors in reverse order, from last to first.":"Play the second color, then the first, then the fourth, then the third, and finally the second color again.";
 t.push(keys(keyprompt,keyseq.map(v=>COLORS.indexOf(v)),"피아노 연주 기록","Played colors: "+keyseq.join(" → ")+".","피아노 건반이 울리고 거울이 은은하게 빛난다.",H.key));
 let mirrorAns=e||n?""+KEYNUM[keyseq[0]]+KEYNUM[keyseq.at(-1)]:""+KEYNUM[keyseq[0]]+KEYNUM[keyseq[2]]+KEYNUM[keyseq[4]];
 t.push(input(e||n?"Use the music note. Enter the number of the first key and the last key you played.":"Use the music note. Enter the numbers of the first, third and fifth keys you played.",mirrorAns,"거울의 기록","The ghost is Mira. She wants her lost memories back.","거울 속에서 유령이 모습을 드러냈다. 무서운 표정이 아니라 슬픈 표정이다.",H.mirror,3));
 t.push(use("Use the piano record and the mirror record to help Mira.",[17,18],"음악실 기억 조각","Music Room memory restored.","Mira가 미소 지으며 다락방을 가리킨다.",H.use));
 // Attic
 t.push(read((h?"Start at the blue flag. Move two squares up, then move three squares right. Read the map for the rest.\n\n":"")+"I am Mira. The house keeps my five memories. Put them back, and the door will open. I do not want to hurt you.","Mira의 일기","Mira는 너희를 가두려던 것이 아니었다. 잃어버린 기억을 되찾고 싶었던 것이다."));
 t.push(route(MAPS[mode][1],"다락방 기억 조각","Attic memory restored.","마지막 기억 조각이 푸른 빛을 내며 나타났다."));
 t.push(mk("roomOrder","Listen to Mira. Put all five rooms in the order she says.",ROOM_NAMES,[], "속삭임 기록","", "Mira가 집을 열기 위한 장소의 순서를 알려 주었다.",["장소 이름을 차례대로 듣고 선택하자.","Foyer=현관, Library=도서실, Kitchen=주방, Music Room=음악실, Attic=다락방.","다시 들으며 하나씩 기록하자."]));
 t.push(mk("code",e?"Read the five memory digits. Put them in the order of Mira's message.":n?"Read the five digits in Mira's order. Add 1 to each digit. If a digit is 9, write 0.":"Read the five memory digits in Mira's order. Use the rule written on each memory. If a result is 10 or more, subtract 10. If it is below 0, add 10.",[],null,"현관 열쇠","The front door is ready to open.","다섯 기억이 하나로 모였다. 마지막 자물쇠가 열렸다.",["기억 조각의 숫자와 속삭임 기록의 장소 순서를 함께 보자.",e?"Put in order=순서대로 놓기.":n?"Add 1=1을 더한다. 9에 1을 더하면 0.":"Add=더하기, subtract=빼기, keep=그대로. Subtract the digit from 9=9에서 그 숫자를 뺀다.",e?"순서대로 숫자를 이어 쓰자.":n?"각 숫자를 따로 1씩 바꾼 뒤 연결하자.":"장소마다 적힌 규칙을 먼저 적용한 뒤 Mira가 말한 순서대로 이어 쓰자."]));
 t.push(use("Use the front door key. Let Mira's memories go home.",[23],"탈출 성공","You solved the mystery!","Mira가 고맙다는 인사를 남기고 사라졌다. 저택의 문이 열리고 새벽빛이 들어온다.",H.use));
 t.forEach((p,i)=>{p.id=i;p.room=Math.floor(i/5);p.requires=i===0?[]:[i-1];if(p.type==="code")p.requires=[...MEMORIES,22];if(p.type==="use")p.requires=[...new Set([i-1,...p.answer])];});
 return t;
}
