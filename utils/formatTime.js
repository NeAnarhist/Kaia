// Функция для форматирования времени.
const formatTime = ms => {
    const days = Math.floor(ms / 86_400_000);
    const hours = Math.floor(ms / 3_600_000) % 24;
    const minutes = Math.floor(ms / 60_000) % 60;

    return `${days} дн. ${hours} ч. ${minutes} мин.`;
};

module.exports = { formatTime };