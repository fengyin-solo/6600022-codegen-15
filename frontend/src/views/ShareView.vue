<template>
  <div class="min-h-screen bg-gray-950 flex flex-col items-center p-4">
    <header class="w-full max-w-4xl mb-6">
      <h1 class="text-2xl font-bold text-green-400 text-center">棋谱分享</h1>
      <p class="text-center text-gray-500 text-sm mt-1">查看对局过程与最终结果</p>
    </header>

    <div v-if="loading" class="flex flex-col items-center justify-center py-20">
      <svg class="animate-spin h-10 w-10 text-green-500 mb-4" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
      </svg>
      <p class="text-gray-400">加载中...</p>
    </div>

    <div v-else-if="!gameData" class="flex flex-col items-center justify-center py-20">
      <svg class="w-16 h-16 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
      </svg>
      <p class="text-gray-400 mb-2">无效的分享链接</p>
      <p class="text-gray-600 text-sm mb-6">棋谱数据可能已损坏或格式不正确</p>
      <button
        @click="goHome"
        class="px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors text-sm font-medium"
      >
        返回首页
      </button>
    </div>

    <div v-else class="flex flex-col lg:flex-row gap-6 max-w-4xl w-full items-start justify-center">
      <div class="flex-shrink-0">
        <GameBoard />
      </div>

      <div class="w-full lg:w-72 space-y-4">
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-700">
          <h3 class="text-lg font-bold text-green-400 mb-3">对局信息</h3>
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-400">对弈时间</span>
              <span class="text-white">{{ gameData.createdAt }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">总手数</span>
              <span class="text-white">{{ gameData.moves.length }} 手</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">对局时长</span>
              <span class="text-white">{{ formatDuration(gameData.duration) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">结果</span>
              <span
                class="font-bold"
                :class="gameData.winner === 1 ? 'text-gray-300' : gameData.winner === 2 ? 'text-white' : 'text-yellow-400'"
              >
                {{ gameData.winner === 1 ? '黑棋胜' : gameData.winner === 2 ? '白棋胜' : '平局' }}
              </span>
            </div>
          </div>
        </div>

        <div class="bg-gray-900 rounded-xl p-4 border border-gray-700">
          <h3 class="text-lg font-bold text-green-400 mb-3">回放控制</h3>

          <div class="text-center mb-3">
            <span class="text-gray-400 text-sm">
              第 {{ store.replayIndex }} / {{ store.replayMoves.length }} 手
            </span>
          </div>

          <div class="w-full bg-gray-800 rounded-full h-2 mb-4">
            <div
              class="bg-green-500 h-2 rounded-full transition-all"
              :style="{ width: `${(store.replayIndex / store.replayMoves.length) * 100}%` }"
            />
          </div>

          <div class="flex items-center justify-center gap-2 mb-4">
            <button
              @click="store.replayGoToStart()"
              class="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 text-gray-300 transition-colors"
              title="回到开始"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/>
              </svg>
            </button>
            <button
              @click="store.replayStepBack()"
              class="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 text-gray-300 transition-colors"
              title="上一步"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <button
              @click="store.toggleReplayPlay()"
              class="p-3 bg-green-600 rounded-lg hover:bg-green-500 text-white transition-colors"
              :title="store.isReplayPlaying ? '暂停' : '播放'"
            >
              <svg v-if="!store.isReplayPlaying" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
              <svg v-else class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6zM14 4h4v16h-4z"/>
              </svg>
            </button>
            <button
              @click="store.replayStepForward()"
              class="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 text-gray-300 transition-colors"
              title="下一步"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
            <button
              @click="store.replayGoToEnd()"
              class="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 text-gray-300 transition-colors"
              title="跳到结尾"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"/>
              </svg>
            </button>
          </div>

          <div class="flex items-center justify-center gap-2 mb-4">
            <span class="text-xs text-gray-500">速度:</span>
            <button
              v-for="speed in speeds"
              :key="speed.value"
              @click="store.setReplaySpeed(speed.value)"
              class="px-2 py-1 text-xs rounded transition-colors"
              :class="store.replaySpeed === speed.value ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'"
            >
              {{ speed.label }}
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <button
            @click="handleCopyLink"
            class="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2"
          >
            <svg v-if="!copied" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/>
            </svg>
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            {{ copied ? '已复制' : '复制链接' }}
          </button>

          <button
            @click="goHome"
            class="w-full py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
            </svg>
            返回首页
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useGameStore } from '../store/game';
import GameBoard from '../components/GameBoard.vue';
import { parseShareLink, generateShareLink, copyToClipboard, type ShareGameData } from '../utils/share';
import type { GameRecord } from '../types';

const store = useGameStore();
const loading = ref(true);
const gameData = ref<ShareGameData | null>(null);
const copied = ref(false);

const speeds = [
  { label: '慢', value: 2000 },
  { label: '中', value: 1000 },
  { label: '快', value: 500 },
  { label: '极快', value: 200 },
];

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes > 0) {
    return `${minutes} 分 ${secs} 秒`;
  }
  return `${secs} 秒`;
}

function loadGameData() {
  const data = parseShareLink(window.location.hash);
  gameData.value = data;

  if (data) {
    const record: GameRecord = {
      id: 'share-' + Date.now().toString(),
      moves: data.moves,
      winner: data.winner,
      createdAt: data.createdAt,
      duration: data.duration,
    };
    store.startReplay(record);
    store.replayGoToEnd();
  }

  loading.value = false;
}

function handleCopyLink() {
  if (!gameData.value) return;
  const link = generateShareLink(gameData.value);
  copyToClipboard(link).then(success => {
    if (success) {
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 2000);
    }
  });
}

function goHome() {
  store.stopReplay();
  window.location.hash = '';
}

function handleHashChange() {
  loading.value = true;
  loadGameData();
}

onMounted(() => {
  loadGameData();
  window.addEventListener('hashchange', handleHashChange);
});

onUnmounted(() => {
  window.removeEventListener('hashchange', handleHashChange);
});
</script>
