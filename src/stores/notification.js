import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref([]);

  /**
   * Add a new notification
   * @param {string} message - The message to display
   * @param {string} type - 'success', 'error', 'info', 'warning'
   * @param {number} duration - Duration in ms (default 3000)
   */
  const add = (message, type = 'info', duration = 3000) => {
    const id = Date.now();
    notifications.value.push({ id, message, type });

    if (duration > 0) {
      setTimeout(() => {
        remove(id);
      }, duration);
    }
  };

  /**
   * Remove a notification by ID
   * @param {number} id 
   */
  const remove = (id) => {
    notifications.value = notifications.value.filter(n => n.id !== id);
  };

  return {
    notifications,
    add,
    remove
  };
});
