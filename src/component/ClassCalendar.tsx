'use client';

import React, { useEffect, useState } from 'react';
import FullCalendar, { } from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayjs from 'dayjs';
import ClassModal from './ClassModal';
import api from '@/axios.interceptor';

interface CalendarEvent {
  title: string;
  start: string | Date;
  end: string | Date;
  instructorId: string;
  roomTypeId: string;
}

const ClassCalendar: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const today = dayjs();
      const from = today.startOf('month').format('YYYY-MM-DD');
      const to = today.endOf('month').format('YYYY-MM-DD');
      const res = await api.get(`/api/classes/calendar-range?from=${from}&to=${to}`);
      const data = res.data.data || [];
      const mapped: any[] = data.map((d: any) => ({
        title: d.title,
        start: d.start,
        end: d.end,
        extendedProps: {
          instructorId: d.instructorId,
          roomTypeId: d.roomTypeId,
        },
      }));
      setEvents(mapped);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEventClick = (clickInfo: any) => {
    const event = clickInfo.event;
    setSelectedEvent({
      title: event.title,
      start: event.start!,
      end: event.end!,
      instructorId: event.extendedProps.instructorId,
      roomTypeId: event.extendedProps.roomTypeId,
    });
    setIsModalOpen(true);
  };

  const handleDateClick = (dateInfo: any) => {
    setSelectedEvent({
      title: '',
      start: dateInfo.date,
      end: dayjs(dateInfo.date).add(1, 'hour').toDate(),
      instructorId: '',
      roomTypeId: '',
    });
    setIsModalOpen(true);
  };

  return (
    <div className="p-4">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        events={events}
        eventClick={handleEventClick}
        dateClick={handleDateClick}
        height="auto"
      />

      {isModalOpen && selectedEvent && (
        <ClassModal
          event={selectedEvent}
          onClose={() => setIsModalOpen(false)}
          refreshEvents={fetchEvents}
        />
      )}
    </div>
  );
};

export default ClassCalendar;
