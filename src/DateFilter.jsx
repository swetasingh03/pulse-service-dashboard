import React, { useRef, useState } from "react";
import { CalendarDays, ChevronDown, X } from "lucide-react";
export default function DateFilter({ dates, days, range, apply }) {
  const ref = useRef();
  const [from, setFrom] = useState(days[0]);
  const [to, setTo] = useState(days.at(-1));
  const open = () => {
    setFrom(days[0]);
    setTo(days.at(-1));
    ref.current.showModal();
  };
  return (
    <>
      <label>
        <CalendarDays />
        <select
          aria-label="Date range"
          value={range}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (n) apply(n);
            else open();
          }}
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
          <option value={0}>Custom dates</option>
        </select>
        <ChevronDown />
      </label>
      {!range && (
        <button className="edit" onClick={open}>
          Edit dates
        </button>
      )}
      <dialog ref={ref} aria-label="Custom dates">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (from <= to) {
              apply(0, from, to);
              ref.current.close();
            }
          }}
        >
          <div className="row">
            <h2>Custom dates</h2>
            <button
              type="button"
              aria-label="Cancel"
              onClick={() => ref.current.close()}
            >
              <X />
            </button>
          </div>
          <p>Choose any day or range in the October 2026 snapshot.</p>
          {["Start date", "End date"].map((title, i) => (
            <label key={title}>
              {title}
              <input
                type="date"
                required
                min={dates[0]}
                max={dates.at(-1)}
                value={i ? to : from}
                onChange={(e) => (i ? setTo : setFrom)(e.target.value)}
              />
            </label>
          ))}
          {from > to && (
            <p role="alert">End date must be on or after start date.</p>
          )}
          <button className="primary" disabled={!from || !to || from > to}>
            Apply dates
          </button>
        </form>
      </dialog>
    </>
  );
}
