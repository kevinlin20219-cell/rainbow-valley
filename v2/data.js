/* 彩虹谷 · 内容：物品、居民、一起做的事、采集点、装饰。只有数据，没有画面。
 * 要在 core.js 之前加载：window.GAME 告诉共用的框架，这款游戏用哪份存档、从什么进度开始。
 */
window.GAME = {
  key: 'rainbow-valley-v1',
  fresh: () => ({
    coins: 10, day: 1, at: 'home', colors: 0, bag: {}, got: {}, known: {}, stallDay: 0, ended: 0,
    fr: {}, decor: [], dinv: {}, area: 'near',
    lv: { cake: 1, scale: 1, bracelet: 1, outfit: 1, pay: 1, truck: 1, garden: 1, share: 1, code: 1, route: 1, calendar: 1, decimal: 1, mirror: 1, vote: 1, berries: 1, boat: 1, pairs: 1, nets: 1, lines: 1, parcel: 1, tiles: 1, shapes: 1, bamboo: 1 },
    done: { cake: 0, scale: 0, bracelet: 0, outfit: 0, pay: 0, truck: 0, garden: 0, share: 0, code: 0, route: 0, calendar: 0, decimal: 0, mirror: 0, vote: 0 },
    prog: { cake: 0, scale: 0, bracelet: 0, outfit: 0, pay: 0, truck: 0, garden: 0, share: 0, code: 0, route: 0, calendar: 0, decimal: 0, mirror: 0, vote: 0, berries: 0, boat: 0, pairs: 0, nets: 0, lines: 0, parcel: 0, tiles: 0, shapes: 0, bamboo: 0 }
  })
};

window.V = {
  COLORS: ['#ff6b81', '#ff9f43', '#ffd32a', '#7bed9f', '#48dbfb', '#5f8bff', '#b983ff'],
  COLOR_NAMES: ['红', '橙', '黄', '绿', '青', '蓝', '紫'],

  /* base：摆摊时大家平常肯出的价钱 */
  ITEMS: {
    berry: { e: '🍓', n: '露珠草莓', d: '清早带着露水摘的，又红又甜。' }, wheat: { e: '🌾', n: '金穗麦', d: '面包房后面的麦田里长的，磨成面粉最香。' },
    egg: { e: '🥚', n: '暖阳蛋', d: '晒着太阳的草窝里捡的，还是热乎的。' }, flower: { e: '🌸', n: '风铃花', d: '风一吹就轻轻晃，像一串小铃铛。' },
    shell: { e: '🐚', n: '月光贝', d: '河滩上的贝壳，里面藏着一颗小珍珠。' },
    milk: { e: '🥛', n: '鲜牛奶', d: '奶牛棚里每天早上挤的，喝一口甜丝丝。' }, sugar: { e: '🍬', n: '甜菜糖', d: '甜菜田里挖的甜菜，熬成了雪白的糖。' },
    bread: { e: '🍞', n: '云朵面包', d: '和阿栗一起烤的，软得像云。', base: 8 }, cake: { e: '🍰', n: '草莓奶油蛋糕', d: '阿栗的拿手点心，一层奶油一层草莓。', base: 15 },
    bracelet: { e: '📿', n: '月光贝手链', d: '和桃桃一起串的，长短刚刚好。', base: 18 }, dress: { e: '👗', n: '风铃花裙', d: '桃桃设计的裙子，裙摆上开满小花。', base: 25 },
    /* 河对岸 */
    seed: { e: '🌱', n: '星星花种', d: '花园草地里捡的，一小包里有好多颗。' }, reed: { e: '📜', n: '芦苇纸', d: '河边的芦苇做的纸，写字、做信封都好用。' },
    dew: { e: '💧', n: '星光露', d: '钟楼边的树叶上，早上会凝出亮晶晶的露珠。' },
    pot: { e: '🪴', n: '小盆花', d: '和绵绵一起种的，花圃围得正好。', base: 12 }, bouquet: { e: '💐', n: '彩虹花束', d: '花种分得一样多，花才开得一样好。', base: 16 },
    letter: { e: '✉️', n: '彩虹信封', d: '编码写对了，信才不会送错。', base: 10 }, ribbon: { e: '🎀', n: '星光缎带', d: '量得刚刚好的缎带，会一闪一闪。', base: 14 },
    banner: { e: '🎏', n: '舞台彩旗', d: '左右对称的彩旗，挂在舞台上最好看。', base: 22 }
  },

  /* 一起做的事：act 是用哪个数学玩法；need 要带的材料；out 做出来的东西（三颗星做出 3 个）；at 是几颗心解锁 */
  JOBS: {
    bread: { res: 'bear', act: 'scale', craft: 'bread', n: '烤云朵面包', need: { wheat: 2, milk: 1 }, out: 'bread', at: 1 },
    cake: { res: 'bear', act: 'cake', craft: 'cake', n: '做草莓奶油蛋糕', need: { wheat: 2, sugar: 1, milk: 1, egg: 1, berry: 2 }, out: 'cake', at: 2 },
    berries: { res: 'bear', act: 'berries', n: '装草莓果盒', need: { berry: 2 }, coins: 4, at: 2 },
    bracelet: { res: 'fox', act: 'bracelet', n: '串月光贝手链', need: { shell: 3 }, out: 'bracelet', at: 1 },
    dress: { res: 'fox', act: 'outfit', n: '配风铃花裙', need: { flower: 2, shell: 1 }, out: 'dress', at: 2 },
    nets: { res: 'fox', act: 'nets', n: '折正方体礼盒', need: {}, coins: 4, at: 1 },
    pins: { res: 'fox', act: 'pairs', n: '做数字胸针', need: { shell: 1 }, coins: 4, at: 2 },
    lamps: { res: 'bear', act: 'lines', n: '给面包房挂彩灯', need: {}, coins: 4, at: 1 },
    tags: { res: 'fox', act: 'code', n: '写编码', need: {}, coins: 4, at: 2 },
    post: { res: 'pig', act: 'route', n: '送货走近路', need: {}, coins: 5, at: 2 },
    count: { res: 'pig', act: 'pay', n: '清点货款', need: {}, coins: 3, at: 1 },
    load: { res: 'pig', act: 'truck', n: '装车送货', need: {}, coins: 4, at: 2 },
    weigh: { res: 'pig', act: 'boat', n: '学曹冲称小象', need: {}, coins: 5, at: 2 },
    fence: { res: 'sheep', act: 'garden', n: '围花圃种花', need: { seed: 2 }, out: 'pot', at: 1 },
    split: { res: 'sheep', act: 'share', n: '分花种扎花束', need: { seed: 1, flower: 2 }, out: 'bouquet', at: 2 },
    stamp: { res: 'otter', act: 'parcel', n: '打包信件', need: { reed: 2 }, out: 'letter', at: 1 },
    floor: { res: 'otter', act: 'tiles', n: '铺邮局地砖', need: {}, coins: 5, at: 2 },
    bed: { res: 'sheep', act: 'shapes', n: '拼花坛', need: {}, coins: 5, at: 2 },
    poles: { res: 'deer', act: 'bamboo', n: '搭竹竿舞台', need: {}, coins: 5, at: 2 },
    days: { res: 'owl', act: 'calendar', n: '排日历', need: {}, coins: 4, at: 1 },
    tape: { res: 'owl', act: 'decimal', n: '量星光缎带', need: { dew: 2 }, out: 'ribbon', at: 2 },
    flags: { res: 'deer', act: 'mirror', n: '做舞台彩旗', need: { reed: 1, ribbon: 1 }, out: 'banner', at: 1 },
    poll: { res: 'deer', act: 'vote', n: '数投票选节目', need: {}, coins: 5, at: 2 }
  },

  /* 居民：color 是他带回来的那一段彩虹；from 是彩虹回来几段之后他才出现 */
  RES: {
    bear: {
      n: '阿栗', e: '🐻', role: '面包师 · 话不多，心很软', color: 0, from: 0, place: '栗子面包房', x: 276, y: 346, love: ['cake'], like: ['berry', 'bread', 'egg'],
      chat: ['我最爱吃草莓蛋糕了。', '刚出炉的面包最香。', '草莓要挑红的才甜。', '今天的风里有麦子的味道。'],
      story: {
        1: [{ who: 'bear', t: '这个…好甜。谢谢你。' }, { who: 'bear', t: '彩虹没了颜色，没人来买面包，我就不烤了。' }, { who: 'bear', t: '你愿意和我一起烤吗？带 2 束{wheat}和 1 瓶{milk}来！' }],
        2: [{ who: 'bear', t: '好久没这么开心了！' }, { who: 'bear', t: '我教你做{cake}：要 2 束{wheat}、1 袋{sugar}、1 瓶{milk}、1 个{egg}、2 颗{berry}。' }, { who: 'bear', t: '磨面、称料、打蛋、烘烤、装饰，一步一步来。' }],
        3: [{ who: 'bear', t: '我想办一场下午茶，把大家请回来。' }, { who: 'bear', t: '要 2 块{cake}和 3 朵{flower}。你能帮我吗？' }]
      },
      wish: { n: '下午茶会', need: { cake: 2, flower: 3 }, coins: 30, hat: 'chef', hatName: '厨师帽', opens: ['新朋友　桃桃和她的手作屋', '新材料　河滩上的月光贝'],
        after: [{ who: 'bear', t: '茶会开始啦！大家快来！' }, { who: 'cat', t: '看！彩虹的红色回来了！' }, { who: 'fox', t: '好香呀…我是桃桃。我回来开手作屋啦！' }, { who: 'cat', t: '河滩也露出来了，那儿能捡到{shell}。' }] }
    },
    fox: {
      n: '桃桃', e: '🦊', role: '手作师 · 最爱亮晶晶的东西', color: 1, from: 1, place: '桃桃手作屋', x: 774, y: 352, love: ['bracelet'], like: ['flower', 'shell', 'cake'],
      chat: ['亮晶晶的手链，我看一天都不腻。', '花和贝壳，都是做手工的好材料。', '阿栗的蛋糕真好吃。', '河边的贝壳每天早上都有新的。'],
      story: {
        1: [{ who: 'fox', t: '谢谢你的礼物！' }, { who: 'fox', t: '捡 3 个{shell}来，我们一起串手链吧。' }],
        2: [{ who: 'fox', t: '你的手真巧。' }, { who: 'fox', t: '再教你配{dress}：要 2 朵{flower}和 1 个{shell}。' }],
        3: [{ who: 'fox', t: '我想办一个手作市集！' }, { who: 'fox', t: '要 2 条{bracelet}和 2 个{bread}，招待来的客人。' }]
      },
      wish: { n: '手作市集', need: { bracelet: 2, bread: 2 }, coins: 40, dress: 'dress', dressName: '公主裙', opens: ['新朋友　猪大叔和大篷车集市'],
        after: [{ who: 'fox', t: '市集开张！' }, { who: 'cat', t: '彩虹的橙色回来了！' }, { who: 'pig', t: '听说这儿又热闹了，我的货车也回来啦！' }] }
    },
    pig: {
      n: '猪大叔', e: '🐷', role: '集市老板 · 算账一把好手', color: 2, from: 2, place: '大篷车集市', x: 280, y: 534, love: ['dress'], like: ['bread', 'cake', 'bracelet'],
      chat: ['漂亮的裙子最好卖，我也喜欢。', '定价太高没人买，太低又白忙。', '山谷越漂亮，来的客人越多。', '做生意，账要算清楚。'],
      story: {
        1: [{ who: 'pig', t: '小兔子，你做的东西真不错。' }, { who: 'pig', t: '送你一个小摊位，自己定价卖吧！' }, { who: 'pig', t: '有空也来帮我点点货款。' }],
        2: [{ who: 'pig', t: '货越来越多啦，来帮我装车吧！' }],
        3: [{ who: 'pig', t: '河上的桥断了，对岸的朋友回不来。' }, { who: 'pig', t: '修桥要 80 个金币。再带 1 条{dress}，当作给对岸朋友的见面礼。' }]
      },
      wish: { n: '修好小桥', need: { dress: 1 }, cost: 80, coins: 0, opens: ['小桥通了　对岸还有四位朋友'],
        after: [{ who: 'pig', t: '桥修好啦！' }, { who: 'cat', t: '彩虹的黄色回来了！' }, { who: 'cat', t: '对岸还有四种颜色，等着我们去找。' }] },
      /* 先坐船去过对岸的话，换这几句 */
      boat: {
        story: { 3: [{ who: 'pig', t: '河上的桥断了，过河只能坐小船。' }, { who: 'pig', t: '修桥要 80 个金币。再带 1 条{dress}，当作给对岸朋友的见面礼。' }] },
        after: [{ who: 'pig', t: '桥修好啦！' }, { who: 'cat', t: '彩虹的黄色回来了！' }, { who: 'cat', t: '以后过河，不用坐小船啦。' }], opens: ['小桥通了　过河不用坐小船了'],
        afterAll: [{ who: 'pig', t: '桥修好啦！' }, { who: 'cat', t: '黄色回来了……彩虹完整了！' }, { who: 'bun', t: '七种颜色都回来啦！谢谢大家！' }], opensAll: ['小桥通了　过河不用坐小船了', '彩虹完整了　七种颜色都回来了']
      }
    },

    /* ───── 河对岸（第二幕）───── */
    sheep: {
      n: '绵绵', e: '🐑', area: 'far', role: '园丁 · 慢慢的，最会种花', color: 3, from: 3, place: '绵绵花园', x: 446, y: 536, love: ['bouquet'], like: ['flower', 'seed', 'bread'],
      chat: ['花要一点一点长，急不来。', '篱笆围得正正好，花才住得舒服。', '种子要分得一样多，每盆才公平。', '以前对岸开满了花。'],
      story: {
        1: [{ who: 'sheep', t: '咩…你是从小桥那边来的？' }, { who: 'sheep', t: '大风把篱笆吹倒了，花园都荒了。' }, { who: 'sheep', t: '带 2 包{seed}来，我们先围一块花圃。' }],
        2: [{ who: 'sheep', t: '花圃围得真好！' }, { who: 'sheep', t: '我教你扎{bouquet}：要 1 包{seed}、2 朵{flower}。花种要平均分到花盆里。' }],
        3: [{ who: 'sheep', t: '我想办一个花园开放日，请大家来看花。' }, { who: 'sheep', t: '要 2 盆{pot}和 1 束{bouquet}。' }]
      },
      wish: { n: '花园开放日', need: { pot: 2, bouquet: 1 }, coins: 40, hat: 'flower', hatName: '小花环', opens: ['新朋友　邮差波波和河畔邮局', '新材料　河边的芦苇纸'],
        after: [{ who: 'sheep', t: '花园开门啦！大家快来看！' }, { who: 'cat', t: '看！彩虹的绿色回来了！' }, { who: 'otter', t: '好多花呀…我是邮差波波，邮局又能开门了！' }, { who: 'cat', t: '河边长出了芦苇，能做{reed}。' }] },
      boat: { story: { 1: [{ who: 'sheep', t: '咩…你是坐小船过来的？' }, { who: 'sheep', t: '大风把篱笆吹倒了，花园都荒了。' }, { who: 'sheep', t: '带 2 包{seed}来，我们先围一块花圃。' }] } }
    },
    otter: {
      n: '波波', e: '🦦', area: 'far', role: '邮差 · 跑得快，记性好', color: 4, from: 4, place: '河畔邮局', x: 452, y: 376, love: ['shell'], like: ['bracelet', 'reed', 'cake'],
      chat: ['一大堆信，先看能分成几捆，就用除法。', '邮局的地面有好多格，一格 1 平方分米。', '1 平方米里，能铺下 100 块 1 平方分米的小砖。', '咕咕的钟楼上，能看见整个山谷。'],
      story: {
        1: [{ who: 'otter', t: '信堆成小山了，乱糟糟的。' }, { who: 'otter', t: '带 2 张{reed}来，我们把信分好、捆好、装进信封。' }],
        2: [{ who: 'otter', t: '信都捆好啦！可邮局的地面坏了好几块。' }, { who: 'otter', t: '我们一起算一算，要铺多少块新地砖。' }],
        3: [{ who: 'otter', t: '我想给远方的朋友寄信，告诉他们彩虹谷回来了。' }, { who: 'otter', t: '要 3 个{letter}和 1 束{bouquet}。' }]
      },
      wish: { n: '寄信给远方', need: { letter: 3, bouquet: 1 }, coins: 40, acc: 'bag', accName: '小挎包', opens: ['新朋友　咕咕和星星钟楼', '新材料　钟楼边的星光露'],
        after: [{ who: 'otter', t: '信都寄出去啦！' }, { who: 'cat', t: '彩虹的青色回来了！' }, { who: 'owl', t: '咕咕…钟楼的钟又能敲响了。我是咕咕。' }, { who: 'cat', t: '钟楼边的树叶上有{dew}。' }] }
    },
    owl: {
      n: '咕咕', e: '🦉', area: 'far', role: '钟楼守护人 · 什么日子都记得', color: 5, from: 5, place: '星星钟楼', x: 760, y: 396, love: ['cake'], like: ['dew', 'ribbon', 'egg'],
      chat: ['一年 12 个月，有大月，也有小月。', '下午 3 时，就是 15 时。', '小数点像一颗小圆点，把米和分米分开。', '每一天都值得好好记住。'],
      story: {
        1: [{ who: 'owl', t: '钟楼的日历被风吹乱了。' }, { who: 'owl', t: '你能帮我排排日子吗？不用带东西，我给你工钱。' }],
        2: [{ who: 'owl', t: '谢谢你，日子都对上了。' }, { who: 'owl', t: '带 2 滴{dew}来，我们做{ribbon}，挂在钟楼上。' }],
        3: [{ who: 'owl', t: '我想做一本星光节日历，让大家都记住节日。' }, { who: 'owl', t: '要 2 条{ribbon}和 1 个{letter}。' }]
      },
      wish: { n: '星光节日历', need: { ribbon: 2, letter: 1 }, coins: 40, acc: 'glasses', accName: '圆圆眼镜', opens: ['新朋友　铃铃和月亮舞台'],
        after: [{ who: 'owl', t: '星光节定下来啦！' }, { who: 'cat', t: '彩虹的蓝色回来了！' }, { who: 'deer', t: '叮铃～我是铃铃。舞台空了好久，我想再跳一次舞。' }] }
    },
    deer: {
      n: '铃铃', e: '🦌', area: 'far', role: '舞蹈家 · 喜欢左右对称的东西', color: 6, from: 6, place: '月亮舞台', x: 600, y: 664, love: ['dress'], like: ['banner', 'flower', 'bracelet'],
      chat: ['左右对称的东西，看起来最舒服。', '从正面看和从上面看，样子可不一样。', '大家喜欢什么节目，要先数一数。', '跳舞时，手臂能摆出直角、锐角和钝角。'],
      story: {
        1: [{ who: 'deer', t: '舞台的布景都旧了。' }, { who: 'deer', t: '带 1 张{reed}和 1 条{ribbon}来，我们做{banner}。' }],
        2: [{ who: 'deer', t: '布景好漂亮！' }, { who: 'deer', t: '大家都投了票，帮我数一数，看演什么节目。' }],
        3: [{ who: 'deer', t: '我想办一场彩虹音乐会，请山谷里所有的朋友来。' }, { who: 'deer', t: '要 2 面{banner}、1 块{cake}和 1 条{ribbon}。' }]
      },
      wish: { n: '彩虹音乐会', need: { banner: 2, cake: 1, ribbon: 1 }, coins: 60, dress: 'tutu', dressName: '芭蕾纱裙', opens: ['彩虹完整了　七种颜色都回来了'],
        after: [{ who: 'deer', t: '音乐会开始啦！' }, { who: 'cat', t: '紫色回来了……彩虹完整了！' }, { who: 'bun', t: '七种颜色都回来啦！谢谢大家！' }] },
      boat: {
        after: [{ who: 'deer', t: '音乐会开始啦！' }, { who: 'cat', t: '彩虹的紫色回来了！' }, { who: 'cat', t: '彩虹谷那边，还有朋友在等我们。' }], opens: ['对岸的颜色都回来了　去彩虹谷补完彩虹吧']
      }
    }
  },
  ORDER: ['bear', 'fox', 'pig', 'sheep', 'otter', 'owl', 'deer'],

  /* 采集点：每天早上长出来。from 是彩虹回来几段之后才有 */
  SPOTS: [
    { id: 'b1', item: 'berry', n: 2, x: 372, y: 420, bush: 'bush', from: 0 }, { id: 'b2', item: 'berry', n: 2, x: 78, y: 462, bush: 'bush', from: 0 },
    { id: 'w1', item: 'wheat', n: 3, x: 322, y: 364, bush: 'field', from: 0 }, { id: 'e1', item: 'egg', n: 2, x: 556, y: 404, bush: 'nest', from: 0 },
    { id: 'm1', item: 'milk', n: 2, x: 200, y: 470, bush: 'pail', from: 0 }, { id: 'u1', item: 'sugar', n: 2, x: 430, y: 462, bush: 'beet', from: 0 },
    { id: 'f1', item: 'flower', n: 2, x: 506, y: 500, bush: 'bush', from: 0 }, { id: 'f2', item: 'flower', n: 2, x: 668, y: 462, bush: 'bush', from: 0 },
    { id: 's1', item: 'shell', n: 2, x: 812, y: 466, bush: 'sand', from: 1 }, { id: 's2', item: 'shell', n: 2, x: 770, y: 618, bush: 'sand', from: 1 },
    /* 河对岸 */
    { id: 'd1', item: 'seed', n: 2, x: 236, y: 400, bush: 'field', from: 3, area: 'far' }, { id: 'd2', item: 'seed', n: 2, x: 556, y: 540, bush: 'field', from: 3, area: 'far' },
    { id: 'r1', item: 'reed', n: 2, x: 158, y: 316, bush: 'sand', from: 4, area: 'far' }, { id: 'r2', item: 'reed', n: 2, x: 170, y: 668, bush: 'sand', from: 4, area: 'far' },
    { id: 'w2', item: 'dew', n: 2, x: 884, y: 340, bush: 'bush', from: 5, area: 'far' }, { id: 'w3', item: 'dew', n: 2, x: 968, y: 452, bush: 'bush', from: 5, area: 'far' }
  ],

  /* 布置山谷用的东西：c 价钱，p 漂亮值 */
  DECOR: [
    { id: 'tulip', e: '🌷', n: '郁金香', c: 4, p: 1 }, { id: 'mush', e: '🍄', n: '蘑菇灯', c: 4, p: 1 }, { id: 'tree', e: '🌳', n: '小橘树', c: 6, p: 2 }, { id: 'balloon', e: '🎈', n: '气球束', c: 6, p: 2 },
    { id: 'lamp', e: '🏮', n: '纸灯笼', c: 8, p: 2 }, { id: 'bench', e: '🪑', n: '木长椅', c: 10, p: 3 }, { id: 'flag', e: '🎏', n: '鲤鱼旗', c: 12, p: 3 }, { id: 'fountain', e: '⛲', n: '许愿喷泉', c: 30, p: 8 }
  ]
};
