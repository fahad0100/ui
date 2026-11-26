/** Display status only: preserve the stored confirmation/cancellation record. */
export function reservationStatus(booking, now = new Date()) {
  if (booking.status === 'cancelled') return 'cancelled';
  if (booking.status === 'completed') return 'completed';
  const evening = ['evening', 'afternoon', 'day'].includes(booking.slot);
  const endsAt = Date.parse(`${booking.date}T${booking.slot==='day'?'23:59:59':evening?'20:00:00':'12:00:00'}+03:00`);
  return Number.isFinite(endsAt) && endsAt <= now.getTime() ? 'completed' : 'active';
}

export const reservationLabels = {active: 'نشط', completed: 'مكتمل', cancelled: 'ملغى'};

/** Ownership comes from the stud's stable ownerPhone, never a matching display name. */
export function ownerReservations(records, ownerPhone, resolveStud, tab = 'current', now = new Date()) {
  if (!ownerPhone) return [];
  return records.filter(record => resolveStud(record.studId)?.ownerPhone === ownerPhone)
    .filter(record => (reservationStatus(record, now) === 'active') === (tab !== 'past'))
    .slice().sort((a, b) => {
      const order = `${a.date}/${['evening', 'afternoon'].includes(a.slot) ? '1' : '0'}`
        .localeCompare(`${b.date}/${['evening', 'afternoon'].includes(b.slot) ? '1' : '0'}`);
      return tab === 'past' ? -order : order;
    });
}
