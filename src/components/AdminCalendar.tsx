import React, { useState } from 'react';
import Swal from 'sweetalert2';

export const AdminCalendar: React.FC = () => {
  const [calDate, setCalDate] = useState(new Date());
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const adjustedFirstDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Align Mon-Sun
  const totalDays = new Date(year, month + 1, 0).getDate();
  
  const days: (number | null)[] = [];
  for (let i = 0; i < adjustedFirstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= totalDays; i++) {
    days.push(i);
  }

  const today = new Date();
  const isToday = (dayNum: number) => {
    return today.getDate() === dayNum && 
           today.getMonth() === month && 
           today.getFullYear() === year;
  };

  const prevMonth = () => {
    setCalDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCalDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-extrabold text-slate-800 text-sm tracking-wide">
          {monthNames[month]} {year}
        </h3>
        <div className="flex gap-1.5">
          <button 
            type="button"
            onClick={prevMonth}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all text-xs"
          >
            &larr;
          </button>
          <button 
            type="button"
            onClick={nextMonth}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all text-xs"
          >
            &rarr;
          </button>
        </div>
      </div>

      {/* Calendar Board */}
      <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] text-slate-400 tracking-wider mb-2">
        <span>S</span><span>S</span><span>R</span><span>K</span><span>J</span><span>S</span><span>M</span>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center flex-1 items-center">
        {days.map((day, idx) => (
          <div key={idx} className="h-7 flex items-center justify-center">
            {day ? (
              <button 
                type="button"
                onClick={() => Swal.fire('Agenda Harian', `Tidak ada agenda khusus pada tanggal ${day} ${monthNames[month]} ${year}.`, 'info')}
                className={`w-7 h-7 rounded-full text-xs font-bold transition-all flex items-center justify-center ${
                  isToday(day) 
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow' 
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                {day}
              </button>
            ) : (
              <span className="text-slate-200">-</span>
            )}
          </div>
        ))}
      </div>

      {/* Calendar Footer Info */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-bold">
        <span>WAKTU LOKAL</span>
        <span className="text-blue-600 font-mono tracking-wider">{new Date().toLocaleTimeString()} WIB</span>
      </div>
    </div>
  );
};
