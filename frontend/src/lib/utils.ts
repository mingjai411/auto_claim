export function formatCurrency(amount: number | null | undefined): string {
    if (amount == null) return '$0';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function formatDateTime(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatPercent(value: number): string {
    return `${Math.round(value * 100)}%`;
}

export function getConfidenceLevel(confidence: number): 'high' | 'medium' | 'low' {
    if (confidence >= 0.8) return 'high';
    if (confidence >= 0.5) return 'medium';
    return 'low';
}

export function getConfidenceColor(confidence: number): string {
    const level = getConfidenceLevel(confidence);
    switch (level) {
        case 'high': return '#22C55E';
        case 'medium': return '#F59E0B';
        case 'low': return '#EF4444';
    }
}

export function getSeverityColor(severity: number): string {
    if (severity >= 0.7) return '#EF4444';
    if (severity >= 0.4) return '#F59E0B';
    return '#22C55E';
}

export function formatCarPart(part: string): string {
    return part
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

export function formatDamageType(type: string): string {
    return type
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

export function getStatusColor(status: string): string {
    switch (status) {
        case 'done': return '#22C55E';
        case 'processing': return '#2563EB';
        case 'pending': return '#F59E0B';
        case 'failed': return '#EF4444';
        default: return '#94A3B8';
    }
}
