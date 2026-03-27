# Server Lifecycle Management - Suspend vs Delete

## Overview
Nova Nodes uses an automated server lifecycle system that manages servers based on their expiry dates. This document explains when servers are suspended vs deleted.

---

## Server States

### 1. **ACTIVE** 
- Server is running normally
- User has full access
- All features enabled

### 2. **EXPIRING_SOON**
- Server will expire in 5 days or less
- Server still running normally
- User receives warnings to renew

### 3. **SUSPENDED**
- Server has expired (past expiry date)
- Server is stopped but NOT deleted
- Data is preserved
- User can still renew to restore access

### 4. **PENDING_DELETION**
- Server has been suspended for too long
- Will be permanently deleted soon
- Last chance to renew

### 5. **DELETED**
- Server is permanently removed
- All data is lost
- Cannot be recovered
- User must create a new server

---

## Timeline

```
Day 0: Server Created
  ↓
Day 25: EXPIRING_SOON (5 days before expiry)
  ↓
Day 30: EXPIRED → SUSPENDED (server stopped, data preserved)
  ↓
Day 37: PENDING_DELETION (7 days after suspension)
  ↓
Day 40: DELETED (10 days after suspension - permanent)
```

---

## Detailed Timeline

### **Before Expiry**
- **Day -5 to Day 0**: Server shows "EXPIRING_SOON" status
  - Warning messages displayed
  - User can renew anytime
  - Server continues running normally

### **After Expiry - Suspension Phase**
- **Day 0 (Expiry Date)**: Server becomes SUSPENDED
  - Server is automatically stopped
  - Data is preserved on disk
  - User loses access to server
  - User can still renew to restore

### **Grace Period**
- **Day 0 to Day 7**: SUSPENDED (Grace Period)
  - Server remains suspended
  - Data is safe
  - User can renew to restore access
  - Renewal will:
    - Unsuspend the server
    - Start the server
    - Extend expiry by 30 days

### **Pending Deletion**
- **Day 7 to Day 10**: PENDING_DELETION
  - Final warning before permanent deletion
  - Data still preserved
  - Last chance to renew
  - Urgent notifications sent

### **Permanent Deletion**
- **Day 10+**: DELETED
  - Server is permanently removed from Pterodactyl
  - All data is lost forever
  - Cannot be recovered
  - User must create a new server

---

## Configuration

These settings are defined in your `.env` file:

```env
# Auto-suspend servers after expiry (days)
AUTO_SUSPEND_DAYS=3

# Grace period before deletion (days after suspension)
SUSPEND_GRACE_PERIOD=3
```

### Current Settings:
- **AUTO_SUSPEND_DAYS**: Not used (servers suspend immediately on expiry)
- **SUSPEND_GRACE_PERIOD**: 3 days (but actual deletion happens after 10 days)

### Actual Behavior:
The system uses hardcoded values in `src/services/lifecycleScheduler.js`:

```javascript
const DAYS_UNTIL_SUSPENSION = 0;  // Suspend immediately on expiry
const DAYS_UNTIL_DELETION = 10;   // Delete 10 days after suspension
```

---

## What Happens During Each Phase

### **SUSPENDED Phase**
1. Server is stopped via Pterodactyl API
2. `suspendedAt` timestamp is recorded
3. `deleteAt` timestamp is calculated (suspendedAt + 10 days)
4. Server data remains on disk
5. User sees "SUSPENDED" status in dashboard
6. Renewal button is available

### **PENDING_DELETION Phase**
1. Server remains stopped
2. Warning messages intensify
3. Countdown to deletion shown
4. User can still renew
5. Data is still safe

### **DELETED Phase**
1. Server is deleted from Pterodactyl
2. All files are removed
3. Server record is moved to `archivedServers.json`
4. Status changed to "DELETED"
5. Cannot be recovered

---

## Renewal Process

### **When User Renews:**

1. **Payment is processed** via Razorpay
2. **Server is unsuspended** (if suspended)
3. **Server is started** (if stopped)
4. **Expiry date is extended** by 30 days
5. **Status changes** to ACTIVE
6. **Counters reset**:
   - `lastRenewedAt` = current timestamp
   - `renewalCount` incremented
   - `suspendedAt` cleared
   - `deleteAt` cleared

### **Renewal Restrictions:**
- ✅ Can renew ACTIVE servers
- ✅ Can renew EXPIRING_SOON servers
- ✅ Can renew SUSPENDED servers
- ✅ Can renew PENDING_DELETION servers
- ❌ Cannot renew DELETED servers

---

## Files Involved

### **1. Server Lifecycle Service**
- **File**: `src/services/serverLifecycle.js`
- **Purpose**: Core lifecycle logic, status calculations
- **Key Functions**:
  - `getServerStatus()` - Determines current status
  - `getDaysRemaining()` - Calculates days until expiry
  - `shouldSuspend()` - Checks if server should be suspended
  - `shouldDelete()` - Checks if server should be deleted

### **2. Lifecycle Scheduler**
- **File**: `src/services/lifecycleScheduler.js`
- **Purpose**: Automated background job that runs every hour
- **Actions**:
  - Suspends expired servers
  - Deletes servers past grace period
  - Updates server statuses
  - Logs all actions

### **3. Lifecycle Integration**
- **File**: `src/services/lifecycleIntegration.js`
- **Purpose**: Integrates lifecycle with Pterodactyl API
- **Actions**:
  - Suspends servers in Pterodactyl
  - Deletes servers from Pterodactyl
  - Starts/stops servers
  - Manages server power state

### **4. Managed Servers Data**
- **File**: `data/managedServers.json`
- **Purpose**: Stores server lifecycle data
- **Fields**:
  ```json
  {
    "serverId": {
      "serverId": "abc123",
      "userEmail": "user@example.com",
      "createdAt": 1234567890,
      "expiresAt": 1237159890,
      "suspendedAt": null,
      "deleteAt": null,
      "lastRenewedAt": null,
      "renewalCount": 0,
      "monthlyPrice": 299,
      "status": "active"
    }
  }
  ```

### **5. Archived Servers Data**
- **File**: `data/archivedServers.json`
- **Purpose**: Stores deleted server records for history
- **Note**: Servers moved here cannot be recovered

---

## Monitoring Server Lifecycle

### **Check Server Status:**
```bash
# View managed servers
cat data/managedServers.json

# View archived (deleted) servers
cat data/archivedServers.json
```

### **Check Scheduler Logs:**
```bash
# Start backend and watch logs
npm run start:backend

# Look for lifecycle scheduler messages:
# [Lifecycle Scheduler] Running lifecycle check...
# [Lifecycle Scheduler] Suspended server: abc123
# [Lifecycle Scheduler] Deleted server: xyz789
```

### **Manual Lifecycle Check:**
The scheduler runs automatically every hour, but you can trigger it by restarting the backend:
```bash
npm run start:backend
```

---

## Important Notes

### **Data Preservation:**
- ✅ Data is preserved during SUSPENDED phase
- ✅ Data is preserved during PENDING_DELETION phase
- ❌ Data is permanently lost after DELETED phase

### **Renewal Timing:**
- Best time to renew: Before expiry (EXPIRING_SOON)
- Can still renew: During SUSPENDED phase (0-10 days)
- Last chance: During PENDING_DELETION phase (7-10 days)
- Too late: After DELETED phase

### **Automatic Actions:**
- Suspension: Automatic (runs every hour)
- Deletion: Automatic (runs every hour)
- Renewal: Manual (user must initiate)

### **Grace Period:**
- **10 days** total from suspension to deletion
- **7 days** before entering PENDING_DELETION
- **3 days** in PENDING_DELETION before deletion

---

## Troubleshooting

### **Server Not Suspending:**
1. Check if lifecycle scheduler is running
2. Check `data/managedServers.json` for server entry
3. Verify `expiresAt` timestamp is in the past
4. Check backend logs for errors

### **Server Not Deleting:**
1. Check if server has been suspended for 10+ days
2. Verify `deleteAt` timestamp is in the past
3. Check backend logs for Pterodactyl API errors
4. Ensure Pterodactyl credentials are correct

### **Cannot Renew Server:**
1. Check if user is logged in
2. Verify server is not DELETED
3. Check if payment gateway is configured
4. Verify server ownership

---

## Summary

| Phase | Duration | Server State | Data Safe? | Can Renew? |
|-------|----------|--------------|------------|------------|
| ACTIVE | Until expiry | Running | ✅ Yes | ✅ Yes |
| EXPIRING_SOON | Last 5 days | Running | ✅ Yes | ✅ Yes |
| SUSPENDED | 0-7 days | Stopped | ✅ Yes | ✅ Yes |
| PENDING_DELETION | 7-10 days | Stopped | ✅ Yes | ✅ Yes |
| DELETED | Permanent | Removed | ❌ No | ❌ No |

**Key Takeaway**: Users have **10 days** after expiry to renew their server before it's permanently deleted.

---

## Recommendations

### **For Users:**
1. Renew before expiry to avoid suspension
2. Set up payment reminders
3. Monitor server status in dashboard
4. Don't wait until PENDING_DELETION phase

### **For Admins:**
1. Monitor `data/managedServers.json` regularly
2. Check scheduler logs for errors
3. Ensure Pterodactyl API is accessible
4. Keep backup of `managedServers.json`
5. Consider sending email notifications (future feature)

---

## Future Improvements

- [ ] Email notifications for expiring servers
- [ ] SMS alerts for PENDING_DELETION
- [ ] Auto-renewal option
- [ ] Configurable grace periods per plan
- [ ] Server backup before deletion
- [ ] Recovery option for recently deleted servers (within 24 hours)

---

**Last Updated**: January 2026
**Version**: 1.0
