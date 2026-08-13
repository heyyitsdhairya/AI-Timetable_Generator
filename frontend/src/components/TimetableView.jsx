import React, { useState } from 'react';

const TimetableView = ({ schedule, data }) => {
    const [selectedDiv, setSelectedDiv] = useState(data.divisions[0]);

    // Extract the specific division's schedule and SORT by slot index.
    // Sorting ensures providing "place if free" logic for spanning sessions.
    const relevantSchedule = schedule
        .filter(s => s.division === selectedDiv)
        .sort((a, b) => a.slot - b.slot);

    const matrix = Array.from({ length: data.days }, () =>
        Array.from({ length: data.slots_per_day }, () => null)
    );

    relevantSchedule.forEach(assigned => {
        const { day, slot, duration } = assigned;
        if (day < data.days && slot < data.slots_per_day) {
            // Safety: Only place if the slot is FREE. 
            // This prevents conflicts from pushing other cells and breaking the table layout.
            if (matrix[day][slot] === null) {
                matrix[day][slot] = assigned;
                for (let i = 1; i < duration; i++) {
                    if (slot + i < data.slots_per_day) {
                        // Mark as SPAN only if not already occupied (prevents breaking existing blocks)
                        if (matrix[day][slot + i] === null) {
                            matrix[day][slot + i] = "SPAN";
                        }
                    }
                }
            }
        }
    });

    const daysLabels = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

    return (
        <div className="w-full h-full flex flex-col animate-in fade-in duration-500 scale-[0.98] origin-top">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Master Schedule</h2>
                    <p className="text-slate-400 font-medium text-[10px] mt-0.5">Generated dynamically</p>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2">Filter</span>
                    <select
                        value={selectedDiv}
                        onChange={(e) => setSelectedDiv(e.target.value)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer shadow-sm"
                    >
                        {data.divisions.map(div => (
                            <option key={div} value={div}>{div} Division</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="overflow-x-auto rounded-2xl shadow-sm border border-slate-200 bg-white">
                <table className="w-full text-sm text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/80 divide-x divide-slate-100">
                            <th className="px-4 py-3 font-bold text-center text-slate-400 text-[10px] uppercase tracking-widest border-b border-slate-200 min-w-[70px]">Day</th>
                            {Array.from({ length: data.slots_per_day }).map((_, idx) => {
                                let breakHeader = null;
                                const defaultTimes = [
                                    "9:00 to 9:55", "10:00 to 10:55", "11:10 to 12:05", "12:10 to 1:05",
                                    "2:10 to 3:05", "3:10 to 4:05", "4:15 to 5:10", "5:15 to 6:10"
                                ];

                                // Inject breaks only if using the exactly '8 slot' layout (Semester 6 mapping)
                                if (data.slots_per_day === 8 && (idx === 2 || idx === 4 || idx === 6)) {
                                    breakHeader = (
                                        <th key={`break-h-${idx}`} className="px-1 py-3 font-bold text-center text-emerald-600 text-[9px] uppercase tracking-widest border-b border-slate-200 w-8 bg-emerald-50/50">
                                            <div className="flex flex-col items-center">
                                                <span style={{ writingMode: 'vertical-rl' }} className="transform -rotate-180 tracking-[0.2em] mb-1">{idx === 4 ? 'LUNCH' : 'BREAK'}</span>
                                            </div>
                                        </th>
                                    );
                                }
                                return (
                                    <React.Fragment key={`h-${idx}`}>
                                        {breakHeader}
                                        <th className="px-1 py-2 font-bold text-center text-slate-400 text-[9px] uppercase tracking-widest border-b border-slate-200 min-w-[90px]">
                                            <div className="flex flex-col items-center">
                                                <span>Slot {idx + 1}</span>
                                                <span className="text-[8px] opacity-70 mt-0.5">{defaultTimes[idx] || `Custom Time`}</span>
                                            </div>
                                        </th>
                                    </React.Fragment>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {matrix.map((slots, dayIndex) => (
                            <tr key={dayIndex} className="hover:bg-slate-50/30 transition-colors divide-x divide-slate-50">
                                <td className="px-2 py-4 text-center border-r border-slate-100 bg-slate-50/50">
                                    <div className="font-extrabold text-slate-400 text-xs tracking-widest transform -rotate-180" style={{ writingMode: 'vertical-rl' }}>
                                        {daysLabels[dayIndex] || `DAY ${dayIndex + 1}`}
                                    </div>
                                </td>
                                {slots.map((session, slotIndex) => {
                                    let breakCol = null;
                                    if (data.slots_per_day === 8 && (slotIndex === 2 || slotIndex === 4 || slotIndex === 6)) {
                                        breakCol = <td key={`b1-${dayIndex}-${slotIndex}`} className="p-0 border-x border-slate-100 bg-emerald-50/30"><div className="w-8 h-full min-h-[90px]"></div></td>;
                                    }

                                    if (session === "SPAN") return <React.Fragment key={slotIndex}>{breakCol}</React.Fragment>;

                                    return (
                                        <React.Fragment key={slotIndex}>
                                            {breakCol}
                                            <td
                                                colSpan={(() => {
                                                    if (!session) return 1;
                                                    let span = 0;
                                                    const maxSlots = data.slots_per_day;
                                                    const actualDuration = Math.min(session.duration, maxSlots - slotIndex);
                                                    
                                                    for (let i = 0; i < actualDuration; i++) {
                                                        const currentSlotIdx = slotIndex + i;
                                                        span++;
                                                        // If this is not the last slot of the session, check if the NEXT slot has a break before it
                                                        if (i < actualDuration - 1) {
                                                            const nextSlotIdx = currentSlotIdx + 1;
                                                            if (data.slots_per_day === 8 && (nextSlotIdx === 2 || nextSlotIdx === 4 || nextSlotIdx === 6)) {
                                                                span++;
                                                            }
                                                        }
                                                    }
                                                    return span;
                                                })()}
                                                className="p-1 text-center align-top min-w-[90px]"
                                            >
                                                {session ? (
                                                    <div className={`p-1 rounded-lg border-2 flex flex-col items-center justify-center gap-0.5 h-full w-full min-h-[65px] transition-all hover:-translate-y-0.5 hover:shadow-md ${session.type === 'lab' ? 'bg-fuchsia-50 border-fuchsia-100/60 hover:border-fuchsia-200' : session.fixed ? 'bg-amber-50 border-amber-100/60 hover:border-amber-200' : 'bg-indigo-50/60 border-indigo-100/60 hover:border-indigo-200'}`}>
                                                        <span className={`font-black text-[11px] leading-tight text-center tracking-tight ${session.type === 'lab' ? 'text-fuchsia-700' : session.fixed ? 'text-amber-700' : 'text-indigo-700'}`}>
                                                            {session.subject} {session.type === 'lab' && '(Lab)'}
                                                        </span>
                                                        <div className="flex gap-1.5 flex-wrap justify-center mt-1">
                                                            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200/60 text-[10px] font-bold text-slate-500 shadow-sm">
                                                                {session.teacher}
                                                            </span>
                                                            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200/60 text-[10px] font-bold text-slate-500 shadow-sm">
                                                                {session.room}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="h-full min-h-[65px] w-full border-2 border-dashed border-slate-100 rounded-lg flex items-center justify-center bg-slate-50/10">
                                                        <span className="text-slate-300 text-[8px] uppercase tracking-widest font-bold">Free</span>
                                                    </div>
                                                )}
                                            </td>
                                        </React.Fragment>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div >
        </div >
    );
};

export default TimetableView;
