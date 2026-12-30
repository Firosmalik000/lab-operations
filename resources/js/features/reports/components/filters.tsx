import type { Option } from '@/types/options';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export function FilterDate({
    label,
    value,
    onChange,
}: {
    label: string;
    value?: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            <Input
                type="date"
                value={value ?? ''}
                onChange={(event) => onChange(event.target.value)}
            />
        </div>
    );
}

export function FilterSelect({
    label,
    value,
    options,
    more,
    onChange,
}: {
    label: string;
    value?: string;
    options: Option[];
    more?: React.ReactNode;
    onChange: (value: string) => void;
}) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            <Select value={value || 'all'} onValueChange={onChange}>
                <SelectTrigger>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Semua</SelectItem>
                    {options.map((option) => (
                        <SelectItem key={option.id} value={String(option.id)}>
                            {option.code ? `${option.code} — ` : ''}
                            {option.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {more}
        </div>
    );
}
