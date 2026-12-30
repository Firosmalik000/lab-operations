export const getDefaultDateRange = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const pad = (n: number) => String(n).padStart(2, '0');
    const start = `${year}-${pad(month + 1)}-01`;
    const lastDay = new Date(year, month + 1, 0).getDate();
    const end = `${year}-${pad(month + 1)}-${pad(lastDay)}`;
    return { start, end };
};

export const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    try {
        const [year, month, day] = dateStr.split('-');
        if (year && month && day) {
            const date = new Date(Number(year), Number(month) - 1, Number(day));
            return new Intl.DateTimeFormat('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }).format(date);
        }
        return dateStr;
    } catch {
        return dateStr;
    }
};
