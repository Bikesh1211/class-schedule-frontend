import ClassCalendar from '@/component/ClassCalendar';
import React from 'react';

const CalendarPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="p-4 bg-blue-600 text-white text-xl font-bold">Class Scheduler</header>
      <main className="p-4">
        <ClassCalendar />
      </main>
    </div>
  );
};

export default CalendarPage;
