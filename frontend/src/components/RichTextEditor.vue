<template>
  <div class="editor-wrap">
    <div class="editor-toolbar">
      <button type="button" class="ghost" @click="cmd('bold')">B</button>
      <button type="button" class="ghost" @click="cmd('italic')">I</button>
      <button type="button" class="ghost" @click="cmd('insertUnorderedList')">List</button>
      <button type="button" class="ghost" @click="insertLink">Link</button>
    </div>
    <div
      ref="editable"
      class="editor"
      contenteditable="true"
      @input="syncOut"
      @blur="syncOut"
    ></div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';

const props = defineProps({ modelValue: { type: String, default: '' } });
const emit = defineEmits(['update:modelValue']);

const editable = ref(null);

function syncOut() {
  emit('update:modelValue', editable.value?.innerHTML || '');
}

function cmd(command) {
  document.execCommand(command, false);
  syncOut();
}

function insertLink() {
  const url = window.prompt('输入链接 URL');
  if (!url) return;
  document.execCommand('createLink', false, url);
  syncOut();
}

watch(
  () => props.modelValue,
  (value) => {
    if (editable.value && editable.value.innerHTML !== value) {
      editable.value.innerHTML = value || '';
    }
  }
);

onMounted(() => {
  if (editable.value) {
    editable.value.innerHTML = props.modelValue || '';
  }
});
</script>
