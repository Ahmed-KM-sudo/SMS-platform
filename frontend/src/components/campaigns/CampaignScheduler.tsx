import React, { useState } from 'react';
import { Calendar, Clock, Repeat, Globe } from 'lucide-react';

interface SchedulingOptions {
    scheduledSendTime: Date | null;
    timezone: string;
    isRecurring: boolean;
    recurrencePattern: {
        frequency: 'daily' | 'weekly' | 'monthly' | null;
        interval: number;
        endDate: Date | null;
    };
}

interface CampaignSchedulerProps {
    value: SchedulingOptions;
    onChange: (options: SchedulingOptions) => void;
}

const CampaignScheduler: React.FC<CampaignSchedulerProps> = ({ value, onChange }) => {
    const [sendNow, setSendNow] = useState(!value.scheduledSendTime);

    const handleScheduleToggle = (immediate: boolean) => {
        setSendNow(immediate);
        if (immediate) {
            onChange({ ...value, scheduledSendTime: null, isRecurring: false });
        }
    };

    const handleDateTimeChange = (dateTime: string) => {
        onChange({ ...value, scheduledSendTime: new Date(dateTime) });
    };

    const handleRecurringToggle = (recurring: boolean) => {
        onChange({
            ...value,
            isRecurring: recurring,
            recurrencePattern: recurring
                ? { frequency: 'daily', interval: 1, endDate: null }
                : { frequency: null, interval: 1, endDate: null },
        });
    };

    const handleRecurrenceChange = (field: string, val: any) => {
        onChange({
            ...value,
            recurrencePattern: { ...value.recurrencePattern, [field]: val },
        });
    };

    const timezones = [
        'UTC',
        'Africa/Casablanca',
        'Europe/Paris',
        'America/New_York',
        'America/Los_Angeles',
        'Asia/Tokyo',
    ];

    return (
        <div className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-premium border border-gray-100 dark:border-gray-700">
            <div>
                <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary-500" />
                    Campaign Scheduling
                </h3>

                {/* Send Now vs Schedule */}
                <div className="flex gap-4 mb-6">
                    <button
                        type="button"
                        onClick={() => handleScheduleToggle(true)}
                        className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${sendNow
                                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-500 shadow-sm'
                                : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-2 border-transparent hover:border-gray-300'
                            }`}
                    >
                        <Clock className="h-5 w-5 mx-auto mb-1" />
                        Send Immediately
                    </button>
                    <button
                        type="button"
                        onClick={() => handleScheduleToggle(false)}
                        className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${!sendNow
                                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-500 shadow-sm'
                                : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-2 border-transparent hover:border-gray-300'
                            }`}
                    >
                        <Calendar className="h-5 w-5 mx-auto mb-1" />
                        Schedule for Later
                    </button>
                </div>

                {/* Schedule Options */}
                {!sendNow && (
                    <div className="space-y-4 animate-fade-in">
                        {/* Date & Time Picker */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Send Date & Time
                            </label>
                            <input
                                type="datetime-local"
                                value={
                                    value.scheduledSendTime
                                        ? new Date(value.scheduledSendTime.getTime() - value.scheduledSendTime.getTimezoneOffset() * 60000)
                                            .toISOString()
                                            .slice(0, 16)
                                        : ''
                                }
                                onChange={(e) => handleDateTimeChange(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                min={new Date().toISOString().slice(0, 16)}
                            />
                        </div>

                        {/* Timezone Selector */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                <Globe className="h-4 w-4" />
                                Timezone
                            </label>
                            <select
                                value={value.timezone}
                                onChange={(e) => onChange({ ...value, timezone: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            >
                                {timezones.map((tz) => (
                                    <option key={tz} value={tz}>
                                        {tz}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Recurring Toggle */}
                        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                            <div className="flex items-center gap-2">
                                <Repeat className="h-5 w-5 text-primary-500" />
                                <span className="font-semibold text-gray-900 dark:text-white">Recurring Campaign</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={value.isRecurring}
                                    onChange={(e) => handleRecurringToggle(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                            </label>
                        </div>

                        {/* Recurrence Options */}
                        {value.isRecurring && (
                            <div className="space-y-4 p-4 bg-primary-50/50 dark:bg-primary-900/10 rounded-xl border border-primary-200 dark:border-primary-800 animate-fade-in">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Frequency
                                        </label>
                                        <select
                                            value={value.recurrencePattern.frequency || 'daily'}
                                            onChange={(e) => handleRecurrenceChange('frequency', e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        >
                                            <option value="daily">Daily</option>
                                            <option value="weekly">Weekly</option>
                                            <option value="monthly">Monthly</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Every
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={value.recurrencePattern.interval}
                                            onChange={(e) => handleRecurrenceChange('interval', parseInt(e.target.value))}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                        End Date (Optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={value.recurrencePattern.endDate ? value.recurrencePattern.endDate.toISOString().slice(0, 10) : ''}
                                        onChange={(e) => handleRecurrenceChange('endDate', e.target.value ? new Date(e.target.value) : null)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CampaignScheduler;
