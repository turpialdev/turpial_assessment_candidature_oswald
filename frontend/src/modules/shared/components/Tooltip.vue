<script setup lang="ts">
interface Props {
  text: string;
}

const props = defineProps<Props>();
</script>

<template>
  <div class="tooltip-container" :data-tooltip="props.text">
    <slot />
  </div>
</template>

<style scoped>
.tooltip-container {
  display: inline-flex;
  position: relative;
}

/* Tooltip Arrow */
.tooltip-container::before {
  content: '';
  position: absolute;
  bottom: 115%;
  left: 50%;
  transform: translateX(-50%) translateY(4px);
  border-width: 5px;
  border-style: solid;
  border-color: #19191b transparent transparent transparent;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.12s ease-out, transform 0.12s ease-out, visibility 0.12s ease-out;
  z-index: 100;
}

/* Tooltip Text */
.tooltip-container::after {
  content: attr(data-tooltip);
  position: absolute;
  bottom: 128%;
  left: 50%;
  transform: translateX(-50%) translateY(4px);
  background-color: #19191b;
  color: #ffffff;
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  font-size: 0.725rem;
  font-weight: 600;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.12s ease-out, transform 0.12s ease-out, visibility 0.12s ease-out;
  box-shadow: var(--shadow-md);
  z-index: 100;
}

.tooltip-container:hover::before,
.tooltip-container:hover::after {
  opacity: 1;
  visibility: visible;
  transform: translateX(-50%) translateY(0);
}
</style>
