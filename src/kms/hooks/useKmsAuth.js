import { useCallback, useEffect, useState } from 'react';
import { getActiveRole, getUser, getUserRoles, isAuthenticated, setActiveRole } from '../../utils/auth';
import api from '../../api/axios';
import kmsApi from '../services/kmsApi';

export function useKmsAuth() {
  const authenticated = isAuthenticated();
  const user = getUser();
  const localRoles = getUserRoles();
  const [activeRole, setActiveRoleState] = useState(() => getActiveRole());
  const [switchingRole, setSwitchingRole] = useState(false);

  const [capabilities, setCapabilities] = useState(() => ({
    roles: localRoles,
    can_contribute: authenticated && localRoles.includes('admin_komunitas'),
    is_reviewer: false,
    is_admin_bkpsdm: localRoles.includes('admin_bkpsdm'),
  }));
  const [loadingCapabilities, setLoadingCapabilities] = useState(authenticated);

  useEffect(() => {
    setActiveRoleState(getActiveRole());
  }, [authenticated]);

  const fetchCapabilities = useCallback(async () => {
    if (!authenticated) {
      setLoadingCapabilities(false);
      return;
    }

    try {
      const res = await kmsApi.getCapabilities();
      if (res?.data?.data) {
        setCapabilities(res.data.data);
      }
    } catch {
      // Fallback ke data peran lokal bila endpoint belum merespons
    } finally {
      setLoadingCapabilities(false);
    }
  }, [authenticated]);

  useEffect(() => {
    let active = true;
    if (!authenticated) {
      setLoadingCapabilities(false);
      return () => {
        active = false;
      };
    }

    kmsApi.getCapabilities()
      .then((res) => {
        if (!active) return;
        if (res?.data?.data) {
          setCapabilities(res.data.data);
        }
      })
      .catch(() => {
        // Fallback ke data peran lokal bila endpoint belum merespons
      })
      .finally(() => {
        if (active) setLoadingCapabilities(false);
      });

    return () => {
      active = false;
    };
  }, [authenticated]);

  const effectiveRoles = Array.isArray(capabilities.roles) && capabilities.roles.length > 0
    ? capabilities.roles
    : localRoles;

  const switchRole = useCallback(async (targetRole) => {
    if (!authenticated || !targetRole || targetRole === activeRole) {
      return false;
    }
    if (!effectiveRoles.includes(targetRole)) {
      return false;
    }

    setSwitchingRole(true);
    try {
      await api.post('/switch-role', { target_role: targetRole }).catch(() => {});
      const updated = setActiveRole(targetRole);
      if (!updated) {
        return false;
      }
      setActiveRoleState(targetRole);
      await fetchCapabilities();
      return true;
    } finally {
      setSwitchingRole(false);
    }
  }, [authenticated, activeRole, effectiveRoles, fetchCapabilities]);

  return {
    authenticated,
    user,
    roles: effectiveRoles,
    activeRole,
    capabilities,
    loadingCapabilities,
    switchingRole,
    canSwitchRole: authenticated && effectiveRoles.length > 1,
    switchRole,
    canContribute: authenticated && Boolean(capabilities.can_contribute) && activeRole === 'admin_komunitas',
    isReviewer: authenticated && Boolean(capabilities.is_reviewer),
    isAdminBkpsdm: authenticated && (effectiveRoles.includes('admin_bkpsdm') || Boolean(capabilities.is_admin_bkpsdm)) && activeRole === 'admin_bkpsdm',
  };
}

export default useKmsAuth;
