<template>
  <ShareView v-if="isSharePage" />
  <div v-else class="min-h-screen bg-gray-950 flex flex-col items-center p-4">
    <header class="w-full max-w-6xl mb-6">
      <h1 class="text-2xl font-bold text-green-400 text-center">棋类 AI 对弈与棋谱回放系统</h1>
      <p class="text-center text-gray-500 text-sm mt-1">五子棋 · Minimax + Alpha-Beta 剪枝</p>
    </header>

    <div class="flex flex-col lg:flex-row gap-6 max-w-6xl w-full items-start justify-center">
      <!-- Board -->
      <div class="flex-shrink-0">
        <GameBoard />
      </div>

      <!-- Sidebar -->
      <div class="w-full lg:w-80 space-y-4">
        <!-- Game Status -->
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-700">
          <h3 class="text-lg font-bold text-green-400 mb-3">游戏状态</h3>
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-400">状态</span>
              <span class="text-white">
                {{ statusText }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">当前回合</span>
              <span class="flex items-center gap-1">
                <span class="inline-block w-3 h-3 rounded-full" :class="store.currentPlayer === 1 ? 'bg-gray-800 border border-gray-600' : 'bg-white'"></span>
                {{ store.currentPlayer === 1 ? '黑棋' : '白棋' }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">手数</span>
              <span class="text-white">{{ store.currentMoveCount }}</span>
            </div>
            <div v-if="store.winner !== null" class="flex justify-between">
              <span class="text-gray-400">结果</span>
              <span class="font-bold" :class="store.winner === 1 ? 'text-gray-300' : store.winner === 2 ? 'text-white' : 'text-yellow-400'">
                {{ store.winner === 1 ? '黑棋胜' : store.winner === 2 ? '白棋胜' : '平局' }}
              </span>
            </div>
          </div>

          <div class="mt-4 flex gap-2">
            <button
              @click="store.startGame()"
              class="flex-1 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors text-sm font-medium"
            >
              {{ store.status === 'playing' ? '重新开始' : '开始游戏' }}
            </button>
          </div>

          <div v-if="store.isGameOver" class="mt-3">
            <button
              @click="handleShareGame"
              class="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
              </svg>
              分享对局
            </button>
          </div>
        </div>

        <!-- AI Settings -->
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-700">
          <h3 class="text-lg font-bold text-green-400 mb-3">AI 设置</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">启用 AI</span>
              <button
                @click="store.aiConfig.enabled = !store.aiConfig.enabled"
                class="w-12 h-6 rounded-full transition-colors relative"
                :class="store.aiConfig.enabled ? 'bg-green-600' : 'bg-gray-700'"
              >
                <span
                  class="absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform"
                  :class="store.aiConfig.enabled ? 'left-6' : 'left-0.5'"
                />
              </button>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">AI 执</span>
              <div class="flex gap-2">
                <button
                  @click="store.aiConfig.playerColor = 2"
                  class="px-3 py-1 text-xs rounded transition-colors"
                  :class="store.aiConfig.playerColor === 2 ? 'bg-white text-black' : 'bg-gray-800 text-gray-400'"
                >白棋</button>
                <button
                  @click="store.aiConfig.playerColor = 1"
                  class="px-3 py-1 text-xs rounded transition-colors"
                  :class="store.aiConfig.playerColor === 1 ? 'bg-gray-600 text-white' : 'bg-gray-800 text-gray-400'"
                >黑棋</button>
              </div>
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm text-gray-400">搜索深度</span>
                <span class="text-sm text-white">{{ store.aiConfig.depth }}</span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                v-model.number="store.aiConfig.depth"
                class="w-full accent-green-500"
              />
              <div class="flex justify-between text-xs text-gray-600">
                <span>1 (快)</span>
                <span>4 (强)</span>
              </div>
            </div>
            <div v-if="store.isAiThinking" class="flex items-center gap-2 text-yellow-400 text-sm">
              <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              AI 思考中...
            </div>
          </div>
        </div>

        <!-- Replay Panel -->
        <ReplayPanel />
      </div>
    </div>

    <!-- Share Modal -->
    <div
      v-if="showShareModal"
      class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      @click.self="showShareModal = false"
    >
      <div class="bg-gray-900 rounded-xl p-6 border border-gray-700 max-w-md w-full">
        <h3 class="text-lg font-bold text-green-400 mb-4">分享对局</h3>
        <p class="text-gray-400 text-sm mb-4">复制下方链接，分享给好友查看棋局过程。</p>

        <div class="flex gap-2 mb-4">
          <input
            type="text"
            :value="shareLink"
            readonly
            class="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-green-500"
          />
          <button
            @click="handleCopyLink"
            class="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm font-medium flex items-center gap-1"
          >
            <svg v-if="!linkCopied" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/>
            </svg>
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            {{ linkCopied ? '已复制' : '复制' }}
          </button>
        </div>

        <div class="flex gap-2">
          <button
            @click="showShareModal = false"
            class="flex-1 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors text-sm font-medium"
          >
            关闭
          </button>
          <button
            @click="openShareLink"
            class="flex-1 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors text-sm font-medium"
          >
            打开链接
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useGameStore } from './store/game';
import GameBoard from './components/GameBoard.vue';
import ReplayPanel from './components/ReplayPanel.vue';
import ShareView from './views/ShareView.vue';
import { generateShareLink, copyToClipboard, isShareRoute } from './utils/share';
import type { GameRecord } from './types';

const store = useGameStore();

const isSharePage = ref(isShareRoute(window.location.hash));
const showShareModal = ref(false);
const shareLink = ref('');
const linkCopied = ref(false);

const statusText = computed(() => {
  switch (store.status) {
    case 'idle': return '等待开始';
    case 'playing': return '对弈中';
    case 'finished': return '已结束';
    case 'replaying': return '回放中';
    default: return '';
  }
});

function handleHashChange() {
  isSharePage.value = isShareRoute(window.location.hash);
}

function handleShareGame() {
  const record: GameRecord = {
    id: Date.now().toString(),
    moves: [...store.moves],
    winner: store.winner,
    createdAt: new Date().toLocaleString('zh-CN'),
    duration: store.moves.length > 0 ? store.moves[store.moves.length - 1].timestamp - store.moves[0].timestamp : 0,
  };
  shareLink.value = generateShareLink(record);
  linkCopied.value = false;
  showShareModal.value = true;
}

function handleCopyLink() {
  copyToClipboard(shareLink.value).then(success => {
    if (success) {
      linkCopied.value = true;
      setTimeout(() => {
        linkCopied.value = false;
      }, 2000);
    }
  });
}

function openShareLink() {
  window.open(shareLink.value, '_blank');
}

onMounted(() => {
  window.addEventListener('hashchange', handleHashChange);
});

onUnmounted(() => {
  window.removeEventListener('hashchange', handleHashChange);
});
</script>
