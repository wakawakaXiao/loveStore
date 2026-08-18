<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const activeTab = ref('photos')
const showGiftBox = ref(false)
const selectedGift = ref(null)
const copiedGift = ref(null)
const selectedMemory = ref(null)
const selectedPhoto = ref(null)
const selectedAlbum = ref(null)
const chatMessages = ref([])
const activeMessages = ref([])
const chatInfo = ref(null)
const chatDetailOpen = ref(false)
const currentChapterTitle = ref('')
const playbackIndex = ref(0)
const isPlaying = ref(false)
const isTyping = ref(false)
const viewUid = ref(null)
const draftText = ref('')
const chatStream = ref(null)
let playbackTimer = null
let typingTimer = null
const chatCutoff = Date.parse('2026-06-08T12:00:00.000Z')
const selfUid = 'u__9YChoCjSWSOrlAdCPNLHA'
const peerUid = 'u_KA3DiA7dltVjkwwaEQEEAQ'
const selfDisplayName = '元次二萌萌'
const peerDisplayName = '露露椰'
const forwardedLines = [
  ['peer', '因为常换常新'], ['peer', '是！感觉被糊弄了扁扁走开的表情'], ['peer', '最好是真的'],
  ['self', '太有博弈了吧', '13959F69D6EDF185C197C3D63BD46131.jpg'], ['self', '这也要想我在说假话阿'], ['self', '在你眼中我是谁'],
  ['peer', '在你眼中我是~几号~鱼~'], ['peer', '没有！特别感恩'], ['peer', '', '67EA2F75384FC5E0FCC23FA2E2F71323.jpg'],
  ['self', '不是鱼哦，是可爱善良的龙3，是天使哦~'], ['self', '我确实觉得这个本有点儿难了'], ['self', '你之前说你就打了神兵，所以主观上不想给你太大压力'],
  ['peer', '领导还没走'], ['peer', '我不敢偷看视频'], ['peer', '太贴心了捏，萌桑'], ['peer', '眼睛寥寥了'],
  ['self', '所以你想打的话我陪你打'], ['self', '你觉得推着难受了可以不用打'], ['peer', '我吓昏了'], ['peer', '你这两句话真有点暴击了吧'],
  ['peer', '', '2FC52CED781CC968295FC438F9D442F1.jpg'], ['self', '不用看着其他人说啥子就觉得要补啥子内容了不然跟不上'], ['peer', '好'], ['peer', '唉我真的'], ['peer', '', '002708E33091CBD186360DDDB0B47D12.jpg'],
]
const relationshipMessages = ref(forwardedLines.map(([side, text, filename], index) => ({
  id: `relationship-${index}`,
  timestamp: Date.parse('2026-08-18T12:36:06.000Z') + index * 60_000,
  sender: { uid: side === 'self' ? selfUid : peerUid },
  content: { text, resources: filename ? [{ type: 'image', filename }] : [] },
})))
const memories = [
  { icon: '☕', title: '初遇的咖啡馆', date: '2024.03.16', color: 'orange', note: '窗边的位置和一杯奶盖咖啡。' },
  { icon: '🌼', title: '春日小公园', date: '2024.04.07', color: 'green', note: '风很轻，花开得刚刚好。' },
  { icon: '🎡', title: '夏夜游乐园', date: '2024.07.21', color: 'purple', note: '摩天轮升到最高处时的愿望。' },
]
const gifts = [
  { title: '零点套装', image: '/gifts/midnight-set.jpg', code: 'LEG5ZBDY2GO31TEPD43X00000', note: '椰宝，你想要的套装（虽然不懂哪里好看了）。' },
  { title: '就学套装', image: '/gifts/school-set.jpg', code: 'L7PK0Q6SIA5LG21SGWMB10000', note: '曾经你说你没有学生服的幻化，趁这个机会加入幻化柜吧~' },
  { title: '纯白套装', image: '/gifts/pure-white-set.jpg', code: 'LEH5E70K07H573KGANMG10000', note: '之前你问过这个套装名称，我想也是没有纳入囊中的衣服。快加入衣柜吧~' },
]

async function copyRedeemCode(gift) {
  try {
    await navigator.clipboard.writeText(gift.code)
  } catch {
    const input = document.createElement('input')
    input.value = gift.code
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    input.remove()
  }
  copiedGift.value = gift.title
}
const photoAlbums = [
  {
    title: '上海之旅的记录~',
    date: '2026.08.18',
    description: '把上海之旅的好味道和可爱瞬间都装进这一册：从甜点到小笼包，再到偶遇的兔兔。',
    photos: [
      { src: '/photos/shanghai-trip-01.jpg', title: '上海之旅 · 01', place: '上海之旅记录册 · 第 01 页', description: '餐桌上的甜点，先把旅程的第一口甜好好收藏起来。', likes: '08' },
      { src: '/photos/shanghai-trip-02.jpg', title: '上海之旅 · 02', place: '上海之旅记录册 · 第 02 页', description: '热腾腾的小笼包，是抵达上海后最踏实的快乐。', likes: '08' },
      { src: '/photos/shanghai-trip-03.jpg', title: '上海之旅 · 03', place: '上海之旅记录册 · 第 03 页', description: '炸物和蘸料也要拍下来，这页藏着一起挑口味的时刻。', likes: '08' },
      { src: '/photos/shanghai-trip-04.jpg', title: '上海之旅 · 04', place: '上海之旅记录册 · 第 04 页', description: '奶油意面和流心蛋，是午后慢慢享用的一餐。', likes: '08' },
      { src: '/photos/shanghai-trip-05.jpg', title: '上海之旅 · 05', place: '上海之旅记录册 · 第 05 页', description: '这一碗汤和丸子，连筷子伸进镜头的角度都刚刚好。', likes: '08' },
      { src: '/photos/shanghai-trip-06.jpg', title: '上海之旅 · 06', place: '上海之旅记录册 · 第 06 页', description: '切好的小食与木桌，是旅行里不经意却很温暖的一页。', likes: '08' },
      { src: '/photos/shanghai-trip-07.jpg', title: '上海之旅 · 07', place: '上海之旅记录册 · 第 07 页', description: '偶遇的兔兔装置，像是旅途中悄悄出现的小彩蛋。', likes: '08' },
      { src: '/photos/shanghai-trip-08.jpg', title: '上海之旅 · 08', place: '上海之旅记录册 · 第 08 页', description: '最后用一份可爱的黑色小点心，为这次好吃的旅行收尾。', likes: '08' },
    ],
  },
  {
    title: '纯白风味的约稿',
    date: '2026.08.18',
    description: '一册雪白与深黑交织的约稿收藏，在冰晶般的场景里留下三张特别的画面。',
    photos: [
      { src: '/photos/pure-white-commission-01.jpg', title: '纯白风味的约稿 · 01', place: '纯白约稿收藏册 · 第 01 页', description: '雪白的场景与两个人的合影，把这一页留在像冰晶一样明亮的记忆里。', likes: '03' },
      { src: '/photos/pure-white-commission-02.jpg', title: '纯白风味的约稿 · 02', place: '纯白约稿收藏册 · 第 02 页', description: '镜头靠近一点，帽檐、白发和红色点缀都变成了这页的小细节。', likes: '03' },
      { src: '/photos/pure-white-commission-03.jpg', title: '纯白风味的约稿 · 03', place: '纯白约稿收藏册 · 第 03 页', description: '深色盔甲和纯白枝桠相遇，像这本相册里最有力量的一页。', likes: '03' },
    ],
  },
  {
    title: '第一次金币约稿',
    date: '2026.08.18',
    description: '第一次用金币约稿的收藏。意外地，咱俩都觉得这次特别合适。',
    photos: [
      { src: '/photos/first-coin-commission-01.jpg', title: '第一次金币约稿 · 01', place: '金币约稿收藏册 · 第 01 页', description: '第一次用金币约稿的角色头像。意外地，咱俩都觉得这一张特别合适。', likes: '02' },
      { src: '/photos/first-coin-commission-02.jpg', title: '第一次金币约稿 · 02', place: '金币约稿收藏册 · 第 02 页', description: '这次约稿的另一张收藏：刚刚好的搭配，也刚刚好地被我们喜欢。', likes: '02' },
    ],
  },
  {
    title: '约稿的Q版头像',
    date: '2026.08.18',
    description: '一册软乎乎的 Q 版约稿头像。每一张都是专属的小小收藏。',
    photos: [
      { src: '/photos/commissioned-chibi-01.jpg', title: '约稿的Q版头像 · 01', place: '约稿收藏册 · 第 01 页', description: '带着小猫咪的 Q 版头像，今天也要可可爱爱地出发。', likes: '02' },
      { src: '/photos/commissioned-chibi-02.jpg', title: '约稿的Q版头像 · 02', place: '约稿收藏册 · 第 02 页', description: '一张带着小伙伴的 Q 版头像，把小小的故事也画进了这一页。', likes: '02' },
    ],
  },
]

const tabTitle = computed(() => ({ palace: '朝花夕拾', photos: '照片', gifts: '萌萌的礼品站' }[activeTab.value]))
const dateLabel = (timestamp) => new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(timestamp)
const dayLabel = (timestamp) => new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }).format(timestamp)
const visibleMessages = computed(() => activeMessages.value.slice(0, playbackIndex.value))
const nextMessage = computed(() => activeMessages.value[playbackIndex.value])
const chatText = (message) => (message.content?.text || '').replace(/^\[回复消息\]/, '').replace(/\[图片:[^\]]+\]/g, '')
const replyText = (message) => message.content?.elements?.find((element) => element.type === 'reply')?.data?.content
const messageImage = (message) => {
  const filename = message.content?.resources?.find((resource) => resource.type === 'image')?.filename
  if (!filename) return null
  return `/chat-resources/${filename.slice(0, filename.lastIndexOf('.')).toLowerCase()}_${filename}`
}
const avatarFor = (uid) => uid === chatInfo.value?.selfUid ? '/avatars/naozhuo.jpg' : '/avatars/luluye.jpg'
const chatTitle = computed(() => `${peerDisplayName} 和 ${selfDisplayName}`)
const displayName = (uid) => uid === chatInfo.value?.selfUid ? selfDisplayName : peerDisplayName
const currentViewName = computed(() => displayName(viewUid.value))
const activePhotoIndex = computed(() => selectedAlbum.value?.photos.findIndex((photo) => photo.src === selectedPhoto.value?.src) ?? -1)

function scrollChatToLatest() {
  nextTick(() => chatStream.value?.scrollTo({ top: chatStream.value.scrollHeight, behavior: 'smooth' }))
}
function stopPlayback() { clearTimeout(playbackTimer); clearInterval(typingTimer); playbackTimer = null; typingTimer = null; isPlaying.value = false; isTyping.value = false; draftText.value = '' }
function playNext() {
  if (playbackIndex.value >= chatMessages.value.length) return stopPlayback()
  const message = nextMessage.value
  const isMine = message.sender.uid === viewUid.value
  if (isMine) {
    const input = chatText(message) || (messageImage(message) ? '[图片]' : '')
    let characterIndex = 0
    draftText.value = ''
    typingTimer = setInterval(() => {
      draftText.value += input[characterIndex] || ''
      characterIndex += 1
      scrollChatToLatest()
      if (characterIndex >= input.length) {
        clearInterval(typingTimer)
        typingTimer = null
        playbackTimer = setTimeout(() => {
          playbackIndex.value += 1
          draftText.value = ''
          scrollChatToLatest()
          if (isPlaying.value) playbackTimer = setTimeout(playNext, 260)
        }, 320)
      }
    }, 35)
  } else {
    isTyping.value = true
    scrollChatToLatest()
    playbackTimer = setTimeout(() => {
      playbackIndex.value += 1
      isTyping.value = false
      scrollChatToLatest()
      if (isPlaying.value) playbackTimer = setTimeout(playNext, 260)
    }, 560)
  }
}
function openChatReplay(messages, title) {
  chatDetailOpen.value = true
  activeMessages.value = messages
  currentChapterTitle.value = title
  playbackIndex.value = 0
  viewUid.value = chatInfo.value?.selfUid
  isPlaying.value = true
  playNext()
}
function togglePlayback() { if (isPlaying.value) stopPlayback(); else { isPlaying.value = true; playNext() } }
function resetPlayback() { stopPlayback(); playbackIndex.value = 0; scrollChatToLatest() }
function showAllMessages() { stopPlayback(); playbackIndex.value = activeMessages.value.length; scrollChatToLatest() }
function switchView() { viewUid.value = viewUid.value === chatInfo.value?.selfUid ? chatInfo.value?.peerUid : chatInfo.value?.selfUid }
function previousPhoto() {
  if (!selectedAlbum.value?.photos.length) return
  const index = activePhotoIndex.value <= 0 ? selectedAlbum.value.photos.length - 1 : activePhotoIndex.value - 1
  selectedPhoto.value = selectedAlbum.value.photos[index]
}
function nextPhoto() {
  if (!selectedAlbum.value?.photos.length) return
  const index = activePhotoIndex.value >= selectedAlbum.value.photos.length - 1 ? 0 : activePhotoIndex.value + 1
  selectedPhoto.value = selectedAlbum.value.photos[index]
}

async function loadRelationshipShare() {
  const source = await fetch('/relationship-share.html').then((response) => response.text())
  const chunkMatch = source.match(/window.__QCE_CHUNK__ && window.__QCE_CHUNK__\(\{id:[^,]+,messages:(\[.*?\])\}\);/s)
  const forwardedMessage = chunkMatch ? JSON.parse(chunkMatch[1])[1] : null
  if (!forwardedMessage) return
  const documentFragment = new DOMParser().parseFromString(forwardedMessage.html, 'text/html')
  relationshipMessages.value = [...documentFragment.querySelectorAll('.forward-card-line')].map((line, index) => {
    const sender = line.querySelector('.forward-card-sender')?.textContent || ''
    const imageSource = line.querySelector('img')?.getAttribute('src') || ''
    const filename = imageSource ? imageSource.slice(imageSource.lastIndexOf('_') + 1) : ''
    const text = (line.querySelector('.forward-card-body')?.textContent || '').replace(/^\[回复消息\]/, '')
    return {
      id: `relationship-full-${index}`,
      timestamp: Date.parse('2026-08-18T12:36:06.000Z') + index * 60_000,
      sender: { uid: sender.includes('脑浊') ? selfUid : peerUid },
      content: { text, resources: filename ? [{ type: 'image', filename }] : [] },
    }
  })
}

onMounted(async () => {
  const response = await fetch('/chat-history.json')
  const archive = await response.json()
  chatInfo.value = archive.chatInfo
  chatMessages.value = archive.messages.filter((message) => message.timestamp <= chatCutoff)
  await loadRelationshipShare()
})
onBeforeUnmount(stopPlayback)
</script>

<template>
  <main class="page-shell">
    <section class="game-window">
      <header class="topbar">
        <button class="brand" @click="activeTab = 'photos'" aria-label="返回照片页">
          <span class="brand-mark">✦</span><span>MEMORY<br />GARDEN</span>
        </button>
        <nav class="nav-tabs" aria-label="页面导航">
          <button v-for="item in [['photos','照片'], ['gifts','萌萌的礼品站'], ['palace','朝花夕拾']]" :key="item[0]" :class="{ active: activeTab === item[0] }" @click="activeTab = item[0]">{{ item[1] }}</button>
        </nav>
        <button class="sound-btn" title="音乐开关">♫</button>
      </header>

      <div class="content">
        <template v-if="activeTab === 'home'">
          <section class="hero">
            <div class="hero-copy">
              <p class="eyebrow">✦ WELCOME TO OUR LITTLE WORLD ✦</p>
              <h1>把闪闪发光的<br /><em>日子</em> 收藏起来</h1>
              <p class="intro">这里装着我们一起走过的路、看过的风景，<br />还有那些值得永远记住的小小瞬间。</p>
              <button class="pixel-button pink" @click="activeTab = 'palace'">开始探索 <span>→</span></button>
            </div>
            <div class="pixel-scene" aria-label="像素花园插画">
              <div class="sun"></div><div class="cloud c1"></div><div class="cloud c2"></div>
              <div class="mountain m1"></div><div class="mountain m2"></div>
              <div class="house"><span class="roof"></span><span class="door"></span><i></i><b></b></div>
              <div class="tree t1"><i></i><b></b></div><div class="tree t2"><i></i><b></b></div>
              <div class="flower f1">✿</div><div class="flower f2">✿</div><div class="flower f3">✿</div>
              <div class="path"></div>
              <div class="character a">♥</div><div class="character b">★</div>
            </div>
          </section>
          <section class="quick-grid">
            <button class="quick-card palace" @click="activeTab = 'palace'"><span class="mini-icon">⌂</span><strong>朝花夕拾</strong><small>一笔一笔，重温聊天记录</small><span class="arrow">→</span></button>
            <button class="quick-card photos" @click="activeTab = 'photos'"><span class="mini-icon">▣</span><strong>照片回忆</strong><small>翻翻我们的时光相册</small><span class="arrow">→</span></button>
            <button class="quick-card gifts" @click="activeTab = 'gifts'"><span class="mini-icon">🎁</span><strong>萌萌礼品站</strong><small>用小礼物兑换好心情</small><span class="arrow">→</span></button>
          </section>
        </template>

        <section v-else class="module-page">
          <div v-if="activeTab !== 'palace'" class="module-heading"><p class="eyebrow">✦ {{ activeTab === 'photos' ? 'SNAPSHOTS OF HAPPINESS' : 'A LITTLE GIFT FOR YOU' }} ✦</p><h2>{{ tabTitle }}</h2><p>{{ activeTab === 'photos' ? '把时间装进相框，留住每一个笑脸。' : '因不知道地址，只能通过线上礼物的方式来传递爱意，希望椰宝喜欢。' }}</p></div>
          <div v-if="activeTab === 'palace'" class="chat-palace">
            <div v-if="!chatDetailOpen" class="chat-record-list">
              <button class="chat-record-card" @click="openChatReplay(chatMessages, '第一次的120分')">
                <div class="record-avatars"><img src="/avatars/naozhuo.jpg" alt="元次二萌萌头像" /><img src="/avatars/luluye.jpg" alt="露露椰头像" /></div>
                <div><p class="eyebrow">✦ A CHAT ARCHIVE ✦</p><h2>第一次的120分</h2><p>{{ chatTitle }} · 共 {{ chatMessages.length || 143 }} 条聊天记录</p><span>点击进入回放 →</span></div>
              </button>
              <button class="chat-record-card" @click="openChatReplay(relationshipMessages, '确定关系时刻')">
                <div class="record-avatars"><img src="/avatars/naozhuo.jpg" alt="元次二萌萌头像" /><img src="/avatars/luluye.jpg" alt="露露椰头像" /></div>
                <div><p class="eyebrow">✦ FORWARDED CHAT · {{ relationshipMessages.length }} MESSAGES ✦</p><h2>确定关系时刻</h2><p>{{ chatTitle }} · 由聊天记录分享拆分</p><span>点击进入回放 →</span></div>
              </button>
            </div>
            <div v-else class="chat-window">
              <header class="qq-header"><img :src="avatarFor(viewUid)" alt="当前视角头像" /><div><strong>{{ currentChapterTitle || '聊天记录' }}</strong><small>朝花夕拾 · 回放中 · {{ playbackIndex }}/{{ activeMessages.length }}</small></div><div class="qq-actions"><button @click="switchView">切换视角</button><button @click="chatDetailOpen = false; stopPlayback()">×</button></div></header>
              <div class="qq-toolbar"><button @click="togglePlayback">{{ isPlaying ? 'Ⅱ 暂停' : '▶ 继续' }}</button><button @click="resetPlayback">↺ 重播</button><button @click="showAllMessages">跳至结尾</button><span>当前：{{ currentViewName }}</span></div>
              <section ref="chatStream" class="message-stream" aria-label="聊天记录">
                <template v-for="(message, index) in visibleMessages" :key="message.id">
                  <p v-if="index === 0 || new Date(message.timestamp).toDateString() !== new Date(visibleMessages[index - 1].timestamp).toDateString()" class="chat-day">{{ dayLabel(message.timestamp) }}</p>
                  <article class="chat-message" :class="{ mine: message.sender.uid === viewUid }">
                    <img class="message-avatar" :src="avatarFor(message.sender.uid)" :alt="message.sender.name" />
                    <div class="message-content"><small>{{ displayName(message.sender.uid) }} {{ dateLabel(message.timestamp) }}</small><div v-if="replyText(message)" class="reply-preview">回复：{{ replyText(message) }}</div><div class="message-bubble"><img v-if="messageImage(message)" class="chat-image" :src="messageImage(message)" alt="聊天图片" /><span v-if="chatText(message)">{{ chatText(message) }}</span></div></div>
                  </article>
                </template>
                <div v-if="isTyping && nextMessage && nextMessage.sender.uid !== viewUid" class="typing-status"><img :src="avatarFor(nextMessage.sender.uid)" alt="对方头像" /> 对方正在输入中<span>...</span></div>
              </section>
              <footer class="qq-input"><div class="input-tools">☺ &nbsp; 🖼 &nbsp; ✂ &nbsp; ♫ &nbsp; ⋯</div><div class="fake-input"><span v-if="draftText">{{ draftText }}</span><i v-if="draftText"></i></div><button>发送(S)</button></footer>
            </div>
          </div>
          <div v-else-if="activeTab === 'photos'" class="album-shelf">
            <div class="album-label"><span>✦</span> MY LITTLE PHOTO BOOK <span>✦</span></div>
            <button v-for="(album, i) in photoAlbums" :key="album.title" class="album-card" @click="selectedAlbum = album; selectedPhoto = album.photos[0]">
              <span class="album-index">NO. 0{{ i + 1 }}</span>
              <span class="photo-frame"><img :src="album.photos[0].src" :alt="album.title" /><i v-if="album.photos.length > 1" class="page-count">{{ album.photos.length }} PAGES</i></span>
              <strong>{{ album.title }}</strong><small>{{ album.date }} · {{ album.photos.length }} 张</small><span class="open-photo">点击翻阅 →</span>
            </button>
          </div>
          <div v-else class="gift-layout"><div class="gift-card"><span class="gift-box">🎁</span><h3>今日的可爱补给</h3><p>礼品盒里准备了三份特别的惊喜！</p><button class="pixel-button pink" @click="showGiftBox = true">打开礼品盒</button></div></div>
          <button class="back" @click="activeTab = 'photos'">← 回到照片</button>
        </section>
      </div>
    </section>

    <div v-if="selectedMemory" class="modal-shade" @click.self="selectedMemory = null"><article class="pixel-modal"><button class="close" @click="selectedMemory = null">×</button><span class="modal-icon">{{ selectedMemory.icon }}</span><h3>{{ selectedMemory.title }}</h3><p>{{ selectedMemory.date }}</p><hr /><p>{{ selectedMemory.note }}</p></article></div>
    <div v-if="selectedPhoto" class="modal-shade photo-viewer-shade" @click.self="selectedPhoto = null; selectedAlbum = null">
      <article class="photo-viewer" aria-label="照片详情窗口">
        <button class="close viewer-close" @click="selectedPhoto = null; selectedAlbum = null" aria-label="关闭照片窗口">×</button>
        <div class="viewer-image"><button v-if="selectedAlbum.photos.length > 1" class="photo-slide previous" @click="previousPhoto" aria-label="上一张照片">‹</button><img :src="selectedPhoto.src" :alt="selectedPhoto.title" /><button v-if="selectedAlbum.photos.length > 1" class="photo-slide next" @click="nextPhoto" aria-label="下一张照片">›</button><span class="zoom-tag">✦ 放大查看</span></div>
        <aside class="viewer-detail">
          <div class="detail-title"><span class="detail-avatar">✦</span><div><strong>MEMORY GARDEN</strong><small>@our_little_days</small></div></div>
          <div class="detail-copy"><p class="detail-kicker">PHOTO ALBUM · 01</p><h3>{{ selectedPhoto.title }}</h3></div>
          <div class="detail-meta"><span>📍 {{ selectedPhoto.place }}</span><span>◷ {{ selectedAlbum.date }}</span></div>
          <div class="detail-actions"><button>♡ {{ selectedPhoto.likes }}</button><button>▢ 收藏</button><button>↗ 分享</button></div>
          <div v-if="selectedAlbum.photos.length > 1" class="album-pages"><p>这本相册还有 {{ selectedAlbum.photos.length }} 页</p><button v-for="(photo, index) in selectedAlbum.photos" :key="photo.src" :class="{ active: photo.src === selectedPhoto.src }" @click="selectedPhoto = photo"><img :src="photo.src" :alt="`第 ${index + 1} 页`" /><span>0{{ index + 1 }}</span></button></div>
          <div class="tiny-reply"><span>☺</span><p>给这页回忆留一句悄悄话…</p></div>
        </aside>
      </article>
    </div>
    <div v-if="showGiftBox" class="modal-shade" @click.self="showGiftBox = false"><article class="gift-box-modal"><button class="close" @click="showGiftBox = false">×</button><p class="eyebrow">✦ THREE LITTLE SURPRISES ✦</p><h3>礼品盒打开啦！</h3><div class="gift-options"><button v-for="gift in gifts" :key="gift.title" class="gift-option" @click="selectedGift = gift; copiedGift = null"><img :src="gift.image" :alt="gift.title" /><strong>{{ gift.title }}</strong><span>点击查看 →</span></button></div></article></div>
    <div v-if="selectedGift" class="modal-shade" @click.self="selectedGift = null"><article class="gift-detail-modal"><button class="close" @click="selectedGift = null">×</button><img :src="selectedGift.image" :alt="selectedGift.title" /><div class="gift-detail-copy"><p class="eyebrow">✦ SPECIAL GIFT ✦</p><h3>{{ selectedGift.title }}</h3><p>{{ selectedGift.note }}</p><label>兑换码</label><div class="redeem-code"><code>{{ selectedGift.code }}</code><button @click="copyRedeemCode(selectedGift)">{{ copiedGift === selectedGift.title ? '已复制！' : '复制' }}</button></div></div></article></div>
  </main>
</template>
