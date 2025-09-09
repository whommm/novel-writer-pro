<template>
  <header class="h-14 bg-base-200 border-b border-base-300 flex items-center px-4">
    <h1 class="text-lg font-bold">NovelWriter Pro</h1>
    <div class="flex-1"></div>
    <div class="flex items-center gap-2">
      <button class="btn btn-sm" @click="$emit('new-file')">新建</button>
      <button class="btn btn-sm" @click="$emit('save')">保存</button>
    </div>
  </header>
</template>

<script setup lang="ts">
// 轻量占位，具体逻辑由上层/Store处理
</script>
