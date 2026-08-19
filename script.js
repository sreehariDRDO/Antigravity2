/* ==========================================================================
   VIDYARAKSHAK AI — Intelligent School Safety & Surveillance System
   Core Application Engine & Real-Time Logic
   ========================================================================== */

// --- Global Application State ---
const State = {
  mode: 'DEMO', // DEMO or LIVE
  userRole: 'Super Administrator',
  soundEnabled: true,
  wsConnected: false,
  ws: null,
  activeSection: 'dashboard',
  cameras: [
    { id: 'CAM-01', name: 'Main Gate Entrance', location: 'Main Gate', status: 'ONLINE', fps: 30, persons: 4, zone: 'Entry Zone' },
    { id: 'CAM-02', name: 'Central Assembly Ground', location: 'Assembly Ground', status: 'ONLINE', fps: 30, persons: 14, zone: 'Open Field' },
    { id: 'CAM-03', name: 'Academic Block A Corridor', location: 'Corridor Block A', status: 'ONLINE', fps: 25, persons: 8, zone: 'Corridor' },
    { id: 'CAM-04', name: 'Science Laboratory Entrance', location: 'Science Block', status: 'ONLINE', fps: 30, persons: 2, zone: 'Restricted Zone' },
    { id: 'CAM-05', name: 'Junior Playground Area', location: 'Playground', status: 'ONLINE', fps: 30, persons: 18, zone: 'Recreation Zone' },
    { id: 'CAM-06', name: 'Staff Parking Area', location: 'Parking Lot', status: 'ONLINE', fps: 20, persons: 1, zone: 'Vehicle Zone' },
    { id: 'CAM-07', name: 'North Boundary Fence', location: 'Back Gate', status: 'OFFLINE', fps: 0, persons: 0, zone: 'Perimeter' },
    { id: 'CAM-08', name: 'Electrical & Server Room', location: 'Basement', status: 'ONLINE', fps: 30, persons: 0, zone: 'Restricted High Risk' }
  ],
  incidents: [
    {
      id: 'INC-8901',
      timestamp: new Date(Date.now() - 12 * 60000).toLocaleString(),
      camera_id: 'CAM-04',
      camera_name: 'Science Laboratory Entrance',
      location: 'Science Block',
      event_type: 'Restricted Zone Intrusion',
      confidence: 96,
      severity: 'HIGH',
      status: 'New',
      assigned_staff: 'Unassigned',
      remarks: '',
      reasoning: 'AI detected individual crossing virtual boundary into Laboratory area outside scheduled class hours. AI-generated alert — human verification required.',
      snapshot_url: ''
    },
    {
      id: 'INC-8900',
      timestamp: new Date(Date.now() - 35 * 60000).toLocaleString(),
      camera_id: 'CAM-05',
      camera_name: 'Junior Playground Area',
      location: 'Playground',
      event_type: 'Unusual Crowd Formation',
      confidence: 91,
      severity: 'MEDIUM',
      status: 'Acknowledged',
      assigned_staff: 'Vikram Singh',
      remarks: 'Monitoring situation via CCTV. Security guard dispatched to field.',
      reasoning: 'Rapid accumulation of 14 individuals within 40 seconds in southwest corner. Threshold set to 10 persons. AI-generated alert — human verification required.',
      snapshot_url: ''
    },
    {
      id: 'INC-8899',
      timestamp: new Date(Date.now() - 75 * 60000).toLocaleString(),
      camera_id: 'CAM-02',
      camera_name: 'Central Assembly Ground',
      location: 'Assembly Ground',
      event_type: 'Possible Physical Altercation',
      confidence: 94,
      severity: 'CRITICAL',
      status: 'Under Review',
      assigned_staff: 'Smt. Sunita Verma',
      remarks: 'Parents informed for counseling session. Disciplinary committee reviewing footage.',
      reasoning: 'Aggressive fast motion vectors and sudden physical contact pattern detected between two individuals. AI-generated alert — human verification required.',
      snapshot_url: ''
    },
    {
      id: 'INC-8898',
      timestamp: new Date(Date.now() - 120 * 60000).toLocaleString(),
      camera_id: 'CAM-06',
      camera_name: 'Staff Parking Area',
      location: 'Parking Lot',
      event_type: 'Abandoned Object',
      confidence: 89,
      severity: 'MEDIUM',
      status: 'Resolved',
      assigned_staff: 'Vikram Singh',
      remarks: 'Verified forgotten sports bag belonging to sports department. Returned to coach.',
      reasoning: 'Stationary unattended object detected for 140 seconds without associated owner nearby. Threshold 120s.',
      snapshot_url: ''
    }
  ],
  zones: [
    { id: 'ZONE-01', name: 'Lab Restricted Entry', camera_id: 'CAM-04', type: 'Polygon', rule: 'No Entry Without Pass', alert_level: 'HIGH' },
    { id: 'ZONE-02', name: 'Perimeter Boundary Monitor', camera_id: 'CAM-07', type: 'Line Crossing', rule: 'No Boundary Scaling', alert_level: 'CRITICAL' },
    { id: 'ZONE-03', name: 'Corridor Speed Limit Zone', camera_id: 'CAM-03', type: 'Rectangle', rule: 'Max Speed 3.5 m/s', alert_level: 'LOW' }
  ],
  auditLogs: [
    { timestamp: new Date(Date.now() - 240 * 60000).toLocaleString(), user: 'Dr. Rajesh Sharma', action: 'System Startup', module: 'Core System', details: 'VidyaRakshak AI Engine initialized' },
    { timestamp: new Date(Date.now() - 180 * 60000).toLocaleString(), user: 'Vikram Singh', action: 'Login', module: 'Auth', details: 'Security Staff logged in' }
  ],
  charts: {}
};

// --- Web Audio Synthesizer for Alert Sound ---
function playAlertSound(severity) {
  if (!State.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = severity === 'CRITICAL' ? 'sawtooth' : 'sine';
    const freq = severity === 'CRITICAL' ? 880 : (severity === 'HIGH' ? 660 : 440);
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch (e) {
    console.warn("Audio Context error:", e);
  }
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  initLiveClock();
  initNavigation();
  initWebSocket();
  initCameraCanvasStreams();
  renderKPIs();
  renderRecentIncidents();
  renderIncidentTable();
  renderCampusMap();
  renderZonesTable();
  renderAuditLogs();
  renderSystemHealth();

  // Role selector event
  document.getElementById('roleSelector')?.addEventListener('change', (e) => {
    State.userRole = e.target.value;
    showToast(`Switched Role to: ${State.userRole}`, 'info');
    logAudit('Role Switch', 'User Auth', `Switched active role to ${State.userRole}`);
  });

  // Sound toggle button
  document.getElementById('soundToggleBtn')?.addEventListener('click', () => {
    State.soundEnabled = !State.soundEnabled;
    const btn = document.getElementById('soundToggleBtn');
    if (btn) btn.innerHTML = State.soundEnabled ? '🔔 Sound ON' : '🔕 Muted';
    showToast(`Sound Alerts ${State.soundEnabled ? 'Enabled' : 'Muted'}`, 'info');
  });

  // Fetch initial data from backend if available
  fetchBackendData();
});

// --- Fetch Data from Backend API ---
async function fetchBackendData() {
  try {
    const resHealth = await fetch('/api/v1/health');
    if (resHealth.ok) {
      const health = await resHealth.json();
      console.log('Backend connected:', health);
      document.getElementById('wsStatusTag').innerText = 'BACKEND CONNECTED';
    }

    const resKpis = await fetch('/api/v1/kpis');
    if (resKpis.ok) {
      const kpis = await resKpis.json();
      updateKPICards(kpis);
    }

    const resIncidents = await fetch('/api/v1/incidents');
    if (resIncidents.ok) {
      const incs = await resIncidents.json();
      if (incs.length > 0) {
        State.incidents = incs;
        renderRecentIncidents();
        renderIncidentTable();
        renderKPIs();
      }
    }
  } catch (err) {
    console.warn('Backend API offline, running in client standalone mode.', err);
  }
}

// --- Real-time WebSockets ---
function initWebSocket() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/ws/alerts`;
  
  try {
    State.ws = new WebSocket(wsUrl);
    State.ws.onopen = () => {
      State.wsConnected = true;
      document.getElementById('wsStatusTag').innerText = 'LIVE WEBSOCKET';
    };

    State.ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'NEW_ALERT') {
          handleIncomingAlert(payload.data);
        } else if (payload.type === 'INCIDENT_UPDATED') {
          handleIncidentUpdate(payload.data);
        }
      } catch (err) {
        console.error('WS Parse Error', err);
      }
    };

    State.ws.onclose = () => {
      State.wsConnected = false;
      document.getElementById('wsStatusTag').innerText = 'DEMO MODE';
      // Retry connection in 5s
      setTimeout(initWebSocket, 5000);
    };
  } catch (e) {
    console.warn('WebSocket init failed:', e);
  }
}

// --- Live Clock ---
function initLiveClock() {
  const clockEl = document.getElementById('liveClock');
  if (!clockEl) return;
  setInterval(() => {
    const now = new Date();
    clockEl.innerText = `${now.toLocaleDateString()} | ${now.toLocaleTimeString()}`;
  }, 1000);
}

// --- SPA Navigation ---
function initNavigation() {
  const items = document.querySelectorAll('.sidebar-item');
  items.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const sectionId = item.getAttribute('data-section');
      if (!sectionId) return;

      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
      const targetSec = document.getElementById(`section-${sectionId}`);
      if (targetSec) {
        targetSec.classList.add('active');
        State.activeSection = sectionId;
      }

      if (sectionId === 'analytics') {
        renderCharts();
      }
    });
  });
}

// --- KPI Rendering ---
function renderKPIs() {
  const activeAlerts = State.incidents.filter(i => ['New', 'Acknowledged', 'Under Review'].includes(i.status)).length;
  const criticalAlerts = State.incidents.filter(i => ['New', 'Acknowledged'].includes(i.status) && i.severity === 'CRITICAL').length;
  const camerasOnline = State.cameras.filter(c => c.status === 'ONLINE').length;
  const camerasOffline = State.cameras.filter(c => c.status === 'OFFLINE').length;

  document.getElementById('kpiCamerasOnline').innerText = camerasOnline;
  document.getElementById('kpiActiveAlerts').innerText = activeAlerts.toString().padStart(2, '0');
  document.getElementById('kpiCriticalAlerts').innerText = criticalAlerts.toString().padStart(2, '0');
  document.getElementById('kpiIncidentsToday').innerText = State.incidents.length;
  document.getElementById('kpiCamerasOffline').innerText = camerasOffline.toString().padStart(2, '0');
}

function updateKPICards(kpis) {
  document.getElementById('kpiCamerasOnline').innerText = kpis.cameras_online;
  document.getElementById('kpiActiveAlerts').innerText = kpis.active_alerts.toString().padStart(2, '0');
  document.getElementById('kpiCriticalAlerts').innerText = kpis.critical_alerts.toString().padStart(2, '0');
  document.getElementById('kpiIncidentsToday').innerText = kpis.incidents_today;
  document.getElementById('kpiCamerasOffline').innerText = kpis.cameras_offline;
}

// --- Interactive Simulation Handler ---
async function triggerSimulation(eventType) {
  showToast(`Simulating ${eventType}...`, 'info');

  const payload = { event_type: eventType, camera_id: 'CAM-04' };

  try {
    const res = await fetch('/api/v1/simulate-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      // Server will broadcast via WS, but handle manually if WS not open
      if (!State.wsConnected) {
        handleIncomingAlert(data.alert);
      }
    } else {
      triggerLocalSimulation(eventType);
    }
  } catch (err) {
    triggerLocalSimulation(eventType);
  }
}

function triggerLocalSimulation(eventType) {
  const eventConfigs = {
    'FIGHT': { type: 'Possible Physical Altercation', sev: 'CRITICAL', cam: 'CAM-02', loc: 'Assembly Ground', conf: 95, reasoning: 'Aggressive movement vectors & rapid contact pattern. AI-generated alert — human verification required.' },
    'BULLYING': { type: 'Possible Bullying-Like Activity', sev: 'HIGH', cam: 'CAM-05', loc: 'Playground', conf: 92, reasoning: 'Repeated physical interaction surrounding single individual. AI-generated alert — human verification required.' },
    'UNAUTHORIZED_ENTRY': { type: 'Unauthorized Entry / Boundary Crossing', sev: 'HIGH', cam: 'CAM-01', loc: 'Main Gate', conf: 97, reasoning: 'Person crossed perimeter entry zone outside operating hours. AI-generated alert — human verification required.' },
    'ZONE_INTRUSION': { type: 'Restricted Zone Intrusion', sev: 'HIGH', cam: 'CAM-04', loc: 'Science Block', conf: 96, reasoning: 'Unauthorized entry into Science Laboratory polygon. AI-generated alert — human verification required.' },
    'CROWD': { type: 'Unusual Crowd Formation', sev: 'MEDIUM', cam: 'CAM-05', loc: 'Playground', conf: 91, reasoning: 'Rapid crowd density buildup exceeding 10 persons. AI-generated alert — human verification required.' },
    'RUNNING': { type: 'Unusual Running in Corridor', sev: 'MEDIUM', cam: 'CAM-03', loc: 'Corridor Block A', conf: 88, reasoning: 'Velocity exceeded 4.2 m/s in narrow corridor. AI-generated alert — human verification required.' },
    'LOITERING': { type: 'Prolonged Loitering Detected', sev: 'MEDIUM', cam: 'CAM-06', loc: 'Parking Lot', conf: 89, reasoning: 'Stationary individual detected in parking area for >300s. AI-generated alert — human verification required.' },
    'VANDALISM': { type: 'Possible Vandalism Activity', sev: 'MEDIUM', cam: 'CAM-03', loc: 'Corridor Block A', conf: 86, reasoning: 'Forceful contact with glass window/door. AI-generated alert — human verification required.' },
    'ABANDONED_OBJECT': { type: 'Abandoned / Unattended Object', sev: 'MEDIUM', cam: 'CAM-06', loc: 'Parking Lot', conf: 90, reasoning: 'Unattended bag detected stationary for 140s. AI-generated alert — human verification required.' },
    'FALL': { type: 'Possible Fall / Injury Detected', sev: 'CRITICAL', cam: 'CAM-05', loc: 'Playground', conf: 98, reasoning: 'Abrupt vertical position drop followed by immobility. Immediate verification recommended.' },
    'FIRE': { type: 'Possible Fire / Smoke Detected', sev: 'CRITICAL', cam: 'CAM-08', loc: 'Basement', conf: 99, reasoning: 'Thermal luminance anomaly and smoke dynamics detected. Priority CRITICAL.' }
  };

  const cfg = eventConfigs[eventType] || eventConfigs['CROWD'];
  const newAlert = {
    id: `INC-${Math.floor(9000 + Math.random() * 1000)}`,
    timestamp: new Date().toLocaleString(),
    camera_id: cfg.cam,
    camera_name: State.cameras.find(c => c.id === cfg.cam)?.name || 'CCTV Camera',
    location: cfg.loc,
    event_type: cfg.type,
    confidence: cfg.conf,
    severity: cfg.sev,
    status: 'New',
    assigned_staff: 'Unassigned',
    remarks: '',
    reasoning: cfg.reasoning,
    snapshot_url: ''
  };

  handleIncomingAlert(newAlert);
}

function handleIncomingAlert(alert) {
  State.incidents.unshift(alert);
  
  // Flash camera tile
  const camTile = document.getElementById(`tile-${alert.camera_id}`);
  if (camTile) {
    camTile.classList.add('alert-active');
    setTimeout(() => camTile.classList.remove('alert-active'), 8000);
  }

  playAlertSound(alert.severity);
  showToast(`🚨 ${alert.severity}: ${alert.event_type} (${alert.camera_name})`, alert.severity.toLowerCase());
  logAudit('AI Alert Generated', 'Surveillance Engine', `${alert.event_type} detected on ${alert.camera_id}`);

  renderKPIs();
  renderRecentIncidents();
  renderIncidentTable();
  renderCampusMap();
}

function handleIncidentUpdate(data) {
  const inc = State.incidents.find(i => i.id === data.incident_id);
  if (inc) {
    inc.status = data.status;
    if (data.assigned_staff) inc.assigned_staff = data.assigned_staff;
    if (data.remarks) inc.remarks = data.remarks;
  }
  renderKPIs();
  renderRecentIncidents();
  renderIncidentTable();
}

// --- Toast Notifications ---
function showToast(msg, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div style="font-weight:700; font-size:0.85rem;">${msg}</div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 4500);
}

// --- Audit Logger ---
function logAudit(action, module, details) {
  State.auditLogs.unshift({
    timestamp: new Date().toLocaleString(),
    user: State.userRole,
    action: action,
    module: module,
    details: details
  });
  renderAuditLogs();
}

// --- Render Functions ---

function renderRecentIncidents() {
  const list = document.getElementById('recentIncidentsList');
  if (!list) return;

  list.innerHTML = State.incidents.slice(0, 5).map(inc => `
    <div class="kpi-card" style="padding: 12px; margin-bottom: 8px; border-left: 4px solid var(--status-${inc.severity.toLowerCase()}); cursor: pointer;" onclick="openIncidentDetail('${inc.id}')">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="badge badge-${inc.severity.toLowerCase()}">${inc.severity}</span>
        <span style="font-size:0.7rem; color:var(--text-muted);">${inc.timestamp}</span>
      </div>
      <div style="font-weight:700; font-size:0.88rem; margin-top:4px;">${inc.event_type}</div>
      <div style="font-size:0.75rem; color:var(--text-secondary);">${inc.camera_name} • ${inc.confidence}% Confidence</div>
    </div>
  `).join('');
}

function renderIncidentTable() {
  const tbody = document.getElementById('incidentTableBody');
  if (!tbody) return;

  const searchVal = document.getElementById('searchIncidentInput')?.value.toLowerCase() || '';
  const severityVal = document.getElementById('severityFilterSelect')?.value || 'ALL';
  const statusVal = document.getElementById('statusFilterSelect')?.value || 'ALL';

  const filtered = State.incidents.filter(inc => {
    const matchesSearch = inc.event_type.toLowerCase().includes(searchVal) || inc.camera_name.toLowerCase().includes(searchVal) || inc.location.toLowerCase().includes(searchVal);
    const matchesSev = severityVal === 'ALL' || inc.severity === severityVal;
    const matchesStat = statusVal === 'ALL' || inc.status === statusVal;
    return matchesSearch && matchesSev && matchesStat;
  });

  tbody.innerHTML = filtered.map(inc => `
    <tr>
      <td style="font-family:var(--font-mono); font-weight:600;">${inc.id}</td>
      <td style="font-size:0.78rem;">${inc.timestamp}</td>
      <td><strong>${inc.camera_name}</strong><br/><span style="font-size:0.72rem; color:var(--text-muted);">${inc.location}</span></td>
      <td>${inc.event_type}</td>
      <td><span style="font-weight:700; color:#60A5FA;">${inc.confidence}%</span></td>
      <td><span class="badge badge-${inc.severity.toLowerCase()}">${inc.severity}</span></td>
      <td>
        <span class="badge" style="background:rgba(255,255,255,0.08); color:var(--text-primary); border:1px solid var(--border-subtle);">
          ${inc.status}
        </span>
      </td>
      <td style="font-size:0.8rem;">${inc.assigned_staff}</td>
      <td>
        <button class="btn btn-outline" style="padding:4px 10px; font-size:0.75rem;" onclick="openIncidentDetail('${inc.id}')">View Details</button>
      </td>
    </tr>
  `).join('');
}

function openIncidentDetail(id) {
  const inc = State.incidents.find(i => i.id === id);
  if (!inc) return;

  const modal = document.getElementById('incidentModal');
  const body = document.getElementById('incidentModalBody');

  body.innerHTML = `
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px;">
      <div>
        <div style="position:relative; width:100%; height:200px; background:#020408; border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--border-subtle);">
          <canvas id="modalSnapshotCanvas" width="360" height="200" style="width:100%; height:100%;"></canvas>
          <div style="position:absolute; top:8px; left:8px; background:rgba(0,0,0,0.7); color:white; padding:2px 8px; border-radius:4px; font-size:0.7rem; font-family:var(--font-mono);">
            ${inc.camera_id} • SNAPSHOT EVIDENCE
          </div>
        </div>
        <div class="privacy-banner" style="margin-top:14px;">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <div><strong>Privacy & Responsible AI Guardrail:</strong> Human verification required before taking any action.</div>
        </div>
      </div>
      <div>
        <h3 style="font-family:var(--font-heading); font-size:1.2rem; margin-bottom:8px;">${inc.event_type}</h3>
        <div style="display:flex; gap:8px; margin-bottom:12px;">
          <span class="badge badge-${inc.severity.toLowerCase()}">${inc.severity}</span>
          <span class="badge" style="background:rgba(59,130,246,0.2); color:#93C5FD;">AI Confidence: ${inc.confidence}%</span>
        </div>
        <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:12px;">
          <strong>Location:</strong> ${inc.camera_name} (${inc.location})<br/>
          <strong>Time:</strong> ${inc.timestamp}
        </p>
        <div style="background:rgba(15,23,42,0.8); border:1px solid var(--border-subtle); padding:12px; border-radius:var(--radius-md); font-size:0.8rem; margin-bottom:16px;">
          <strong>AI Reasoning Summary:</strong><br/>
          ${inc.reasoning}
        </div>
        
        <div style="margin-bottom:16px;">
          <label style="font-size:0.78rem; color:var(--text-secondary); display:block; margin-bottom:4px;">Change Status</label>
          <select id="modalStatusSelect" class="role-selector" style="width:100%;">
            <option value="New" ${inc.status==='New'?'selected':''}>New</option>
            <option value="Acknowledged" ${inc.status==='Acknowledged'?'selected':''}>Acknowledged</option>
            <option value="Under Review" ${inc.status==='Under Review'?'selected':''}>Under Review</option>
            <option value="Resolved" ${inc.status==='Resolved'?'selected':''}>Resolved</option>
            <option value="False Alert" ${inc.status==='False Alert'?'selected':''}>False Alert</option>
          </select>
        </div>

        <div style="margin-bottom:16px;">
          <label style="font-size:0.78rem; color:var(--text-secondary); display:block; margin-bottom:4px;">Assign Staff</label>
          <input type="text" id="modalStaffInput" class="role-selector" style="width:100%;" value="${inc.assigned_staff}" placeholder="Staff member name">
        </div>

        <div style="margin-bottom:16px;">
          <label style="font-size:0.78rem; color:var(--text-secondary); display:block; margin-bottom:4px;">Action Remarks</label>
          <textarea id="modalRemarksInput" class="role-selector" style="width:100%; height:60px;" placeholder="Add verification remarks...">${inc.remarks || ''}</textarea>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button class="btn btn-primary" onclick="saveIncidentUpdate('${inc.id}')">Save Changes</button>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('active');

  // Render snapshot canvas artwork
  setTimeout(() => renderSnapshotCanvas('modalSnapshotCanvas', inc.severity), 50);
}

function closeIncidentModal() {
  document.getElementById('incidentModal').classList.remove('active');
}

async function saveIncidentUpdate(id) {
  const status = document.getElementById('modalStatusSelect').value;
  const staff = document.getElementById('modalStaffInput').value;
  const remarks = document.getElementById('modalRemarksInput').value;

  try {
    await fetch(`/api/v1/incidents/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: status, assigned_staff: staff, remarks: remarks })
    });
  } catch (e) {
    console.warn('Backend patch failed, updating local state:', e);
  }

  handleIncidentUpdate({ incident_id: id, status: status, assigned_staff: staff, remarks: remarks });
  logAudit(`Update Incident ${id}`, 'Incident Management', `Status set to ${status} by ${staff}`);
  showToast(`Incident ${id} updated to ${status}`, 'info');
  closeIncidentModal();
}

// --- Canvas CCTV Video Feed Simulation ---
function initCameraCanvasStreams() {
  State.cameras.forEach(cam => {
    if (cam.status === 'ONLINE') {
      startCameraCanvasRenderer(`canvas-${cam.id}`, cam);
    }
  });
}

function startCameraCanvasRenderer(canvasId, cam) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let frameCount = 0;
  function draw() {
    frameCount++;
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw simulated CCTV background grid / environment
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    // Draw simulated persons walking around
    const numPersons = cam.persons || 4;
    for (let i = 0; i < numPersons; i++) {
      const offsetX = Math.sin((frameCount + i * 50) * 0.03) * 60 + (i + 1) * (canvas.width / (numPersons + 1));
      const offsetY = Math.cos((frameCount + i * 30) * 0.02) * 25 + canvas.height * 0.5;

      // Draw bounding box
      ctx.strokeStyle = (cam.id === 'CAM-04' && i === 0) ? '#EF4444' : '#10B981';
      ctx.lineWidth = 2;
      ctx.strokeRect(offsetX - 12, offsetY - 25, 24, 50);

      // Label above person
      ctx.fillStyle = (cam.id === 'CAM-04' && i === 0) ? '#EF4444' : '#10B981';
      ctx.font = '9px monospace';
      ctx.fillText(`Person #${101 + i} (${Math.floor(88 + Math.random() * 8)}%)`, offsetX - 20, offsetY - 28);
    }

    // Draw camera scan line
    const scanY = (frameCount * 2) % canvas.height;
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, scanY); ctx.lineTo(canvas.width, scanY); ctx.stroke();

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

function renderSnapshotCanvas(canvasId, severity) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090D16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Background
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(40, 40, 280, 120);

  // Bounding box highlight
  const strokeColor = severity === 'CRITICAL' ? '#EF4444' : (severity === 'HIGH' ? '#F97316' : '#F59E0B');
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(110, 50, 140, 100);

  ctx.fillStyle = strokeColor;
  ctx.font = '11px sans-serif';
  ctx.fillText(`AI TARGET DETECTED [${severity}]`, 110, 42);
}

// --- Campus Safety Map ---
function renderCampusMap() {
  const canvas = document.getElementById('campusMapCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#080C14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw school building outlines
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
  ctx.lineWidth = 2;

  // Main Academic Block
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.fillRect(100, 80, 300, 140);
  ctx.strokeRect(100, 80, 300, 140);
  ctx.fillStyle = '#93C5FD';
  ctx.font = '12px Outfit';
  ctx.fillText('ACADEMIC BLOCK A & B', 170, 150);

  // Science Block
  ctx.fillRect(450, 80, 180, 140);
  ctx.strokeRect(450, 80, 180, 140);
  ctx.fillText('SCIENCE LAB', 490, 150);

  // Assembly Ground
  ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
  ctx.fillRect(100, 260, 240, 180);
  ctx.strokeRect(100, 260, 240, 180);
  ctx.fillStyle = '#6EE7B7';
  ctx.fillText('ASSEMBLY GROUND', 150, 355);

  // Playground
  ctx.fillStyle = 'rgba(245, 158, 11, 0.1)';
  ctx.fillRect(380, 260, 250, 180);
  ctx.strokeRect(380, 260, 250, 180);
  ctx.fillStyle = '#FDE68A';
  ctx.fillText('JUNIOR PLAYGROUND', 430, 355);

  // Draw Camera Pin Nodes
  const pins = [
    { id: 'CAM-01', x: 70, y: 150 },
    { id: 'CAM-02', x: 220, y: 350 },
    { id: 'CAM-03', x: 250, y: 150 },
    { id: 'CAM-04', x: 540, y: 150 },
    { id: 'CAM-05', x: 500, y: 350 },
    { id: 'CAM-06', x: 670, y: 150 },
    { id: 'CAM-07', x: 70, y: 350 }
  ];

  pins.forEach(pin => {
    const activeAlert = State.incidents.find(i => i.camera_id === pin.id && ['New', 'Acknowledged'].includes(i.status));
    const pinColor = activeAlert ? '#EF4444' : '#10B981';

    // Ripple effect if alert
    if (activeAlert) {
      ctx.beginPath();
      ctx.arc(pin.x, pin.y, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(pin.x, pin.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = pinColor;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '10px JetBrains Mono';
    ctx.fillText(pin.id, pin.x - 18, pin.y - 12);
  });
}

// --- Zone Management ---
function renderZonesTable() {
  const tbody = document.getElementById('zoneTableBody');
  if (!tbody) return;

  tbody.innerHTML = State.zones.map(z => `
    <tr>
      <td style="font-weight:700;">${z.name}</td>
      <td>${z.camera_id}</td>
      <td>${z.type}</td>
      <td>${z.rule}</td>
      <td><span class="badge badge-${z.alert_level.toLowerCase()}">${z.alert_level}</span></td>
      <td><button class="btn btn-outline" style="padding:2px 8px; font-size:0.75rem;">Edit</button></td>
    </tr>
  `).join('');
}

// --- Audit Logs ---
function renderAuditLogs() {
  const tbody = document.getElementById('auditLogTableBody');
  if (!tbody) return;

  tbody.innerHTML = State.auditLogs.map(log => `
    <tr>
      <td style="font-size:0.78rem; font-family:var(--font-mono);">${log.timestamp}</td>
      <td style="font-weight:600;">${log.user}</td>
      <td><span style="color:#93C5FD;">${log.action}</span></td>
      <td>${log.module}</td>
      <td style="font-size:0.8rem; color:var(--text-secondary);">${log.details}</td>
    </tr>
  `).join('');
}

// --- System Health Telemetry ---
function renderSystemHealth() {
  const healthContainer = document.getElementById('systemHealthGrid');
  if (!healthContainer) return;

  healthContainer.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-header">CPU Core Load</div>
      <div class="kpi-value" style="color:#60A5FA;">18.4%</div>
      <div class="kpi-footer">8 Cores Active • 42.5°C</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-header">GPU AI Memory</div>
      <div class="kpi-value" style="color:#34D399;">3.8 GB</div>
      <div class="kpi-footer">16 GB Total • CUDA Active</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-header">Inference Rate</div>
      <div class="kpi-value" style="color:#FBBF24;">29.8 FPS</div>
      <div class="kpi-footer">YOLOv8 Real-time Engine</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-header">Database Connectivity</div>
      <div class="kpi-value" style="color:#10B981;">CONNECTED</div>
      <div class="kpi-footer">SQLite3 Persistent DB</div>
    </div>
  `;
}

// --- Analytics Charts (Chart.js fallback) ---
function renderCharts() {
  if (typeof Chart === 'undefined') return;

  // Incident by Type
  const ctxType = document.getElementById('chartIncidentsByType')?.getContext('2d');
  if (ctxType && !State.charts.typeChart) {
    State.charts.typeChart = new Chart(ctxType, {
      type: 'bar',
      data: {
        labels: ['Crowd', 'Intrusion', 'Altercation', 'Loitering', 'Running', 'Object', 'Fall/Injury'],
        datasets: [{
          label: 'Incidents Captured',
          data: [14, 9, 6, 8, 11, 4, 3],
          backgroundColor: '#3B82F6',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  }
}

// --- Report Generation ---
function generateReport(format) {
  window.open(`/api/v1/reports/export?format=${format}`, '_blank');
  logAudit(`Export ${format.toUpperCase()} Report`, 'Reporting Module', 'Generated downloadable safety report');
  showToast(`Generating ${format.toUpperCase()} Report...`, 'info');
}
