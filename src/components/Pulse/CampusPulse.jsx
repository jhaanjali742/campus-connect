import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';

export default function CampusPulse() {
  const {
    data,
    currentUser,
    reportFacilityCrowd,
    addFreebieAlert,
    claimFreebie,
    addRide,
    joinRide,
  } = useCampus();

  // Freebie form
  const [freeTitle, setFreeTitle] = useState('');
  const [freeLocation, setFreeLocation] = useState('');
  const [freeSource, setFreeSource] = useState('');
  const [freeQty, setFreeQty] = useState('');

  // Ride form
  const [rideFrom, setRideFrom] = useState('Campus Main Gate');
  const [rideTo, setRideTo] = useState('');
  const [rideTime, setRideTime] = useState('');
  const [rideVehicle, setRideVehicle] = useState('Cab Split (Uber/Ola)');
  const [rideSeats, setRideSeats] = useState(3);
  const [rideFare, setRideFare] = useState('Rs. 80');

  const handlePostFreebie = (e) => {
    e.preventDefault();
    if (!freeTitle.trim() || !freeLocation.trim()) return;
    addFreebieAlert({
      title: freeTitle.trim(),
      location: freeLocation.trim(),
      source: freeSource.trim() || 'Campus Event',
      quantityLeft: freeQty.trim() || 'Available now',
    });
    setFreeTitle('');
    setFreeLocation('');
    setFreeSource('');
    setFreeQty('');
  };

  const handlePostRide = (e) => {
    e.preventDefault();
    if (!rideTo.trim() || !rideTime.trim()) return;
    addRide({
      from: rideFrom.trim(),
      to: rideTo.trim(),
      departure: rideTime.trim(),
      vehicle: rideVehicle,
      seatsTotal: rideSeats,
      farePerPerson: rideFare.trim(),
    });
    setRideTo('');
    setRideTime('');
  };

  const statusColor = (status) => {
    if (status === 'Quiet') return 'success';
    if (status === 'Moderate') return 'warning';
    return 'danger';
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Section 1: Live Facility Tracker */}
      <div className="cc-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h4 className="fw-bold mb-1">
              <span className="cc-pulse-dot me-2"></span>Live Facility Tracker (Crowd-Sourced)
            </h4>
            <p className="text-muted small mb-0">
              See real-time seat availability and queues before walking across campus. Tap a status button to update the live feed.
            </p>
          </div>
        </div>

        <div className="row g-3">
          {data.pulse.facilities.map((fac) => {
            const color = statusColor(fac.status);
            return (
              <div key={fac.id} className="col-md-6">
                <div className="border rounded-3 p-3 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <span className="badge text-bg-light border mb-1">{fac.category}</span>
                      <h6 className="fw-bold mb-0">{fac.name}</h6>
                    </div>
                    <span className={`badge text-bg-${color}`}>{fac.status}</span>
                  </div>

                  <div className="progress my-2" style={{ height: 8 }}>
                    <div
                      className={`progress-bar bg-${color}`}
                      style={{ width: `${fac.occupancy}%` }}
                    ></div>
                  </div>

                  <div className="d-flex justify-content-between small text-muted mb-3">
                    <span>
                      <strong>{fac.seatsFree}</strong>/{fac.totalSeats} spots free · {fac.waitTime}
                    </span>
                    <span>{fac.lastUpdated}</span>
                  </div>

                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <small className="text-muted">{fac.updatedBy}</small>
                    <div className="btn-group btn-group-sm">
                      {['Quiet', 'Moderate', 'Packed'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          className={`btn ${
                            fac.status === st ? `btn-${statusColor(st)}` : 'btn-outline-secondary'
                          }`}
                          onClick={() => reportFacilityCrowd(fac.id, st)}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2 & 3: Food/Freebie Alerts + Ride-Share Matcher */}
      <div className="row g-4">
        {/* Freebies */}
        <div className="col-lg-6">
          <div className="cc-card p-4 h-100">
            <h5 className="fw-bold mb-1">
              <i className="bi bi-gift-fill text-warning me-2"></i>Last-Minute Food &amp; Freebie Alerts
            </h5>
            <p className="text-muted small mb-3">
              Zero food waste: spot leftover event catering, snacks, or club swag around campus right now.
            </p>

            <form onSubmit={handlePostFreebie} className="bg-light rounded-3 p-3 mb-3">
              <div className="row g-2 mb-2">
                <div className="col-sm-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Item (e.g. Free Veg Biryani Boxes)"
                    value={freeTitle}
                    onChange={(e) => setFreeTitle(e.target.value)}
                  />
                </div>
                <div className="col-sm-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Exact location (e.g. Seminar Hall 2)"
                    value={freeLocation}
                    onChange={(e) => setFreeLocation(e.target.value)}
                  />
                </div>
                <div className="col-sm-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Event source (e.g. Robotics Workshop)"
                    value={freeSource}
                    onChange={(e) => setFreeSource(e.target.value)}
                  />
                </div>
                <div className="col-sm-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Approx left (e.g. 15 plates)"
                    value={freeQty}
                    onChange={(e) => setFreeQty(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-sm btn-warning fw-semibold">
                <i className="bi bi-broadcast me-1"></i>Broadcast Freebie Alert
              </button>
            </form>

            <div className="d-flex flex-column gap-3">
              {data.pulse.freebies.map((item) => (
                <div key={item.id} className="border rounded-3 p-3">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <h6 className="fw-bold mb-1">{item.title}</h6>
                      <div className="small text-secondary">
                        <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                        {item.location}
                      </div>
                      <div className="small text-muted mt-1">
                        {item.source} · <strong>{item.quantityLeft}</strong> · {item.postedAt}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary text-nowrap"
                      onClick={() => claimFreebie(item.id)}
                    >
                      On My Way ({item.claims})
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ride-Share & Commute Matcher */}
        <div className="col-lg-6">
          <div className="cc-card p-4 h-100">
            <h5 className="fw-bold mb-1">
              <i className="bi bi-car-front-fill text-info me-2"></i>Verified Ride-Share &amp; Cab Split
            </h5>
            <p className="text-muted small mb-3">
              Student-only carpool and auto/cab splitting for daily metro commutes, railway station, and airport trips.
            </p>

            <form onSubmit={handlePostRide} className="bg-light rounded-3 p-3 mb-3">
              <div className="row g-2 mb-2">
                <div className="col-sm-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="From"
                    value={rideFrom}
                    onChange={(e) => setRideFrom(e.target.value)}
                  />
                </div>
                <div className="col-sm-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Destination (e.g. Airport T1)"
                    value={rideTo}
                    onChange={(e) => setRideTo(e.target.value)}
                  />
                </div>
                <div className="col-sm-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Time (e.g. Today 6 PM)"
                    value={rideTime}
                    onChange={(e) => setRideTime(e.target.value)}
                  />
                </div>
                <div className="col-sm-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Split fare"
                    value={rideFare}
                    onChange={(e) => setRideFare(e.target.value)}
                  />
                </div>
                <div className="col-sm-4">
                  <select
                    className="form-select form-select-sm"
                    value={rideVehicle}
                    onChange={(e) => setRideVehicle(e.target.value)}
                  >
                    <option>Cab Split (Uber/Ola)</option>
                    <option>Auto Split</option>
                    <option>Personal Carpool</option>
                  </select>
                </div>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                  <label className="small text-muted">Seats:</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    className="form-control form-control-sm"
                    style={{ width: 65 }}
                    value={rideSeats}
                    onChange={(e) => setRideSeats(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-sm btn-info text-white fw-semibold">
                  <i className="bi bi-plus-circle me-1"></i>Post Ride
                </button>
              </div>
            </form>

            <div className="d-flex flex-column gap-3">
              {data.pulse.rides.map((ride) => {
                const joined = ride.joinedBy.includes(currentUser.id);
                return (
                  <div key={ride.id} className="border rounded-3 p-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <span className="badge text-bg-light border mb-1">{ride.vehicle}</span>
                        <h6 className="fw-bold mb-1">
                          {ride.from} <i className="bi bi-arrow-right mx-1 text-primary"></i> {ride.to}
                        </h6>
                        <div className="small text-muted">
                          {ride.departure} · {ride.driver}
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="fw-bold text-primary">{ride.farePerPerson}</div>
                        <small className="text-muted">{ride.seatsLeft} seat(s) left</small>
                      </div>
                    </div>
                    <div className="mt-2 text-end">
                      <button
                        type="button"
                        disabled={!joined && ride.seatsLeft <= 0}
                        className={`btn btn-sm ${joined ? 'btn-success' : 'btn-outline-primary'}`}
                        onClick={() => joinRide(ride.id, currentUser.id)}
                      >
                        {joined ? 'Seat Reserved (Leave)' : ride.seatsLeft > 0 ? 'Join Ride Split' : 'Full'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
