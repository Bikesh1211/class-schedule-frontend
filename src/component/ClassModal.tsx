'use client';

import React, { useState } from 'react';
import dayjs from 'dayjs';
import api from '@/axios.interceptor';

interface TimeSlot {
  startTime: string;
  endTime: string;
}

interface ClassModalProps {
  event: any;
  onClose: () => void;
  refreshEvents: () => void;
}

const recurrenceTypes = ['ONE_TIME', 'DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM'];

const ClassModal: React.FC<ClassModalProps> = ({ event, onClose, refreshEvents }) => {
  const [title, setTitle] = useState(event.title);
  const [start, setStart] = useState(dayjs(event.start).format('YYYY-MM-DDTHH:mm'));
  const [end, setEnd] = useState(dayjs(event.end).format('YYYY-MM-DDTHH:mm'));
  const [instructorId, setInstructorId] = useState(event.instructorId || '');
  const [roomTypeId, setRoomTypeId] = useState(event.roomTypeId || '');
  const [recurrenceType, setRecurrenceType] = useState<'ONE_TIME' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM'>('ONE_TIME');
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([{ startTime: dayjs(event.start).format('HH:mm'), endTime: dayjs(event.end).format('HH:mm') }]);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([]); // 0=Sun ... 6=Sat
  const [daysOfMonth, setDaysOfMonth] = useState<number[]>([]); // 1-31

  const handleAddTimeSlot = () => setTimeSlots([...timeSlots, { startTime: '09:00', endTime: '10:00' }]);
  const handleRemoveTimeSlot = (index: number) => setTimeSlots(timeSlots.filter((_, i) => i !== index));
  const handleTimeSlotChange = (index: number, field: 'startTime' | 'endTime', value: string) => {
    const newSlots = [...timeSlots];
    newSlots[index][field] = value;
    setTimeSlots(newSlots);
  };

  const handleSave = async () => {
    try {
      if (recurrenceType === 'ONE_TIME') {
        if (event._id) {
          await api.patch(`/api/classes/${event._id}`, { title, startDateTime: start, endDateTime: end });
        } else {
          await api.post('/api/classes/one-time', { title, startDateTime: start, endDateTime: end, instructorId, roomTypeId });
        }
      } else {
        // Recurring class
        await api.post('/api/classes/recurring', {
          title,
          instructorId,
          roomTypeId,
          recurrenceType: recurrenceType,
          startDate: dayjs(start).format('YYYY-MM-DD'),
          endDate: dayjs(end).format('YYYY-MM-DD'),
          timeSlots,
          daysOfWeek,
          daysOfMonth,
        });
      }

      refreshEvents();
      onClose();
    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message || 'Error saving class');
    }
  };

  const toggleDayOfWeek = (day: number) => {
    if (daysOfWeek.includes(day)) setDaysOfWeek(daysOfWeek.filter(d => d !== day));
    else setDaysOfWeek([...daysOfWeek, day]);
  };

  const toggleDayOfMonth = (day: number) => {
    if (daysOfMonth.includes(day)) setDaysOfMonth(daysOfMonth.filter(d => d !== day));
    else setDaysOfMonth([...daysOfMonth, day]);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-[500px] space-y-4 overflow-auto max-h-[90vh]">
        <h2 className="text-xl font-bold">{event._id ? 'Edit Class' : 'Add Class'}</h2>

        <input
          type="text"
          placeholder="Class Title"
          className="border p-2 w-full rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <select
          className="border p-2 w-full rounded"
          value={recurrenceType}
          onChange={(e) => setRecurrenceType(e.target.value as any)}
        >
          {recurrenceTypes.map((r) => (
            <option key={r} value={r}>{r.replace('_', ' ')}</option>
          ))}
        </select>

        {recurrenceType === 'ONE_TIME' && (
          <>
            <input type="datetime-local" className="border p-2 w-full rounded" value={start} onChange={e => setStart(e.target.value)} />
            <input type="datetime-local" className="border p-2 w-full rounded" value={end} onChange={e => setEnd(e.target.value)} />
            <input type="text" placeholder="Instructor ID" className="border p-2 w-full rounded" value={instructorId} onChange={e => setInstructorId(e.target.value)} />
            <input type="text" placeholder="Room Type ID" className="border p-2 w-full rounded" value={roomTypeId} onChange={e => setRoomTypeId(e.target.value)} />
          </>
        )}

        {recurrenceType !== 'ONE_TIME' && (
          <>
            <div className="space-y-2">
              <h3 className="font-semibold">Time Slots</h3>
              {timeSlots.map((slot, i) => (
                <div key={i} className="flex space-x-2 items-center">
                  <input type="time" value={slot.startTime} onChange={e => handleTimeSlotChange(i, 'startTime', e.target.value)} className="border p-1 rounded w-24" />
                  <span>to</span>
                  <input type="time" value={slot.endTime} onChange={e => handleTimeSlotChange(i, 'endTime', e.target.value)} className="border p-1 rounded w-24" />
                  <button onClick={() => handleRemoveTimeSlot(i)} className="text-red-500">✕</button>
                </div>
              ))}
              <button onClick={handleAddTimeSlot} className="text-blue-600 font-semibold mt-1">+ Add Slot</button>
            </div>

            {['WEEKLY', 'CUSTOM'].includes(recurrenceType) && (
              <div>
                <h3 className="font-semibold mt-2">Select Days of Week</h3>
                <div className="flex space-x-1 flex-wrap">
                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i) => (
                    <button
                      key={i}
                      className={`px-2 py-1 border rounded ${daysOfWeek.includes(i) ? 'bg-blue-600 text-white' : ''}`}
                      onClick={() => toggleDayOfWeek(i)}
                    >{d}</button>
                  ))}
                </div>
              </div>
            )}

            {recurrenceType === 'MONTHLY' && (
              <div>
                <h3 className="font-semibold mt-2">Select Days of Month</h3>
                <div className="flex flex-wrap gap-1 max-h-32 overflow-auto">
                  {Array.from({length:31}, (_,i)=>i+1).map(day => (
                    <button
                      key={day}
                      className={`px-2 py-1 border rounded ${daysOfMonth.includes(day) ? 'bg-blue-600 text-white' : ''}`}
                      onClick={() => toggleDayOfMonth(day)}
                    >{day}</button>
                  ))}
                </div>
              </div>
            )}

            <input type="text" placeholder="Instructor ID" className="border p-2 w-full rounded" value={instructorId} onChange={e => setInstructorId(e.target.value)} />
            <input type="text" placeholder="Room Type ID" className="border p-2 w-full rounded" value={roomTypeId} onChange={e => setRoomTypeId(e.target.value)} />
            <div className="flex space-x-2 mt-2">
              <label>Start Date:</label>
              <input type="date" value={dayjs(start).format('YYYY-MM-DD')} onChange={e => setStart(e.target.value)} className="border p-1 rounded" />
              <label>End Date:</label>
              <input type="date" value={dayjs(end).format('YYYY-MM-DD')} onChange={e => setEnd(e.target.value)} className="border p-1 rounded" />
            </div>
          </>
        )}

        <div className="flex justify-end space-x-2 mt-4">
          <button className="bg-gray-300 px-4 py-2 rounded" onClick={onClose}>Cancel</button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
};

export default ClassModal;
