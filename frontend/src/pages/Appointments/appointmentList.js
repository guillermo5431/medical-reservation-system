import React, { useEffect, useState } from 'react'
import "../../styles/appointmentList.css"


function appointmentList({ user, apiBaseUrl = "http://localhost:3000"}) {
  // Expected user shape: { id, role: "admin" | "doctor" | "patient", name}
  const role = user?.role || "patient";

  const [appointments, setAppointments] = useState([]);
  const [offices, setOffices] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [filters, setFilters] = useState({
    officeId: "",
    doctorId: "",
    date: "",
    search: "",
  });

  // Load offices (for all roles) and doctors (for admin/patient)
  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};


    const loadDropdowns = async () => {
      try {
        const officeRes = await fetch(`${apiBaseUrl}/offices`, { headers });
        if (officeRes.ok) {
          const officeData = await officeRes.json();
          setOffices(Array.isArray(officeData) ? officeData : []);
        }

        if (role === "admin" || role === "patient") {
          const docRes = await fetch (`{apiBaseUrl}/doctors`, { headers });
          if (docRes.ok) {
            const docData = await docRes.json(); 
            setDoctors(Array.isArray(docData) ? docData : [])
          }
        }
      } catch (err) {
        console.error ("Failed to load filter dropdowns:", err);
      }
    };

    loadDropdowns();
  }, [apiBaseUrl, role]);

  // Fetch role-scoped appointments whenever filters or user change
  useEffect (() => {
    const controller = new AbortController();
    const token = localStorage.getItem("token");

    const fetchAppointments = async () => {
      setLoading(true);
      setError("")

      try {
        const params = new URLSearchParams();
        if (filters.officeId) params.set("officeId", filters.officeId);
        if (filters.doctorId) params.set("doctorId", filters.doctorId);
        if (filters.date) params.set("date", filters.date);
        if (filters.search.trim()) params.set("search", filters.search.trim());

        const queryString = params.toString();
        const ulr = `${apiBaseUrl}/appointments${queryString ? `${queryString}` : "" }`;

        const res = await fetch(url, {
          signal: controller.signal,
           headers: {
            "Content-Type": "application/json",
            ...(token ? {Authorization: `Bearer ${token}` } : {})
           }
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch appointments: ${res.statusText}`);
        }
          
        const data = await res.json();
        setAppointments(Array.isArray(data) ? data : data.appointments || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to load appointments.")
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
    return () => controller.abort(); // Cleanup on unmount or filter change
  }, [apiBaseUrl, role, user?.id, filters]);

  const handleFilterChange = (field, value) => { 
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleReset = () => {
    setFilters({
      officeId: "",
      doctorId: "",
      date: "",
      search: "",
    });
  };


  const handleStatusChange = async (appointmentIs, statusName) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${apiBaseUrl}/appointments/${appointmentId}/status`, { 
        method: "PATCH",
        headers: {
          "Content-Type": "application/json", 
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: statusName }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to update appointment status");
    }

    setAppointments ((prev) =>
    prev.map((appt) => 
      appt.appointment_id === appointmentId 
      ? {
        ...appt,
        appointment_status_id: data.appointment_status_id,
        status_name: data.status_name,
      }
      : appt
    )
  );
} catch (err){
  setError(err.message || "Error updating appointment.");
}

};


  return (
    <div className="appointment-list-page">
      <div className="appointment-list-header">
        <h2>
          {role === "admin" && "All Appointments"}
          {role === "doctor" && "My Doctor Schedule"}
          {role === "patient" && "My Appointments"}
        </h2>
        <button type="button" onClick={handleReset}>
           clear Filters
        </button>
      </div>

    {/* Filters tailored to role + Office (location) filter for all */}
    <div className="appointment-filters">
      <label>
        Office Location:
        <select 
          value={filters.officeId}
          onChange={(e) => handleFilterChange("officeId", e.target.value)}
          >
            <option value="">All Offices</option>
            {offices.map((office) => (
              <option key={office.office_id} value ={office.office_id}>
                {office.address}, {office.city}, {office.state}
              </option>
            ))}
          </select>
      </label>

      {/* Doctors see only their own appointments; admin & patient can filter by doctor */}
      {role !== "doctor" && (
        <label>
          Doctor: 
          <select 
            value={filters.doctorId}
            onChange={(e) => handleFilterChange("doctorId", e.target.value)}
          >
            <option value="">All Doctors</option>
            {doctors.map((doc) => (
              <option key={doc.doctor_id} value={doc.doctor_id}>
                {doc.name} {doc.specialty ? `(${doc.specialty})` : ""}
              </option>
            ))}
          </select>
        </label>
      )}

      <label>
        Date:
        <input 
          type="date"
          value={filters.date}
          onChange={(e) => handleFilterChange("date", e.target.value)}
        /> 
      </label>

      <label>
        Search: 
        <input 
          type="text"
          placeholder={
            role === "patient"
              ? "Doctor, specialty, or city..."
              : "Patient, doctor, or city..."
          }
          value={filters.search}
          onChange={(e) => handleFilterChange("search", e.target.value)}
          />
      </label>
    </div>

    {loading && <p>Loading appointments...</p>}
    {!loading && error && <p className="error-message">{error}</p>}
    {!loading && !error && appointments.length === 0 && (
      <p>No appointments found for the selected filters.</p>
    )}

    {!loading && !error && appointments.length > 0 && (
      <table className="appointment-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Office</th>
            {(role === "admin" || role === "doctor") && <th>Patient</th>}
            {(role === "admin" || role === "patient") && <th>Doctor</th>}
            <th>Specialty</th>
            <th>Specialist</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appt) => {
            const currentStatus = (appt.status_name || "").toLowerCase();
            const isFinalized = 
              currentStatus === "cancelled" || currentStatus === "completed";

            return ( 
              <tr key={appt.appointment_id}>
                <td>{appt.date ? String(appt.date).slice(0, 10) : ""}</td>
                <td>{appt.slotted_time}</td>
                <td>
                  {appt.office_address}, {appt.office_city}
                </td>
                {(role === "admin" || role === "doctor") && ( 
                  <td>{appt.patient_name}</td>
                )}
                {(role === "admin" || role === "patient") && (
                  <td>{appt.doctor_name}</td>
                )}
                <td>{appt.specialty || "-"}</td>
                <td>{appt.specialist_status ? "Yes" : "No"}</td>
                <td>{appt.status_name}</td>
                <td>
                  {role === "doctor" && !isFinalized && (
                    <>
                      <button 
                        type="button"
                        onClick={() => 
                          handleStatusChange(appt.appointment_id, "Completed")
                        }
                      >
                        Complete
                      </button>
                      <button 
                        type="button"
                        onClick={() => 
                          handleStatusChange(appt.appointment_id, "No-Show")
                        }
                      >
                        No-Show
                      </button>
                    </>
                  )}

                  {(role === "patient" || role === "admin") && !isFinalized && (
                    <button 
                      type="button"
                      onClick={() => 
                        handleStatusChange(appt.appointment_id, "Cancelled")
                      }
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>

      </table>
    )}
    </div>
  );
}

export default appointmentList
