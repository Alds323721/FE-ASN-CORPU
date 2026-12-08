import { useEffect, useState } from 'react';
import { getActiveRole, getUser, getUserRoles, isAuthenticated } from '../../utils/auth';
import kmsApi from '../services/kmsApi';

export function useKmsAuth() {
  const authenticated = isAuthenticated();
  const user = getUser();
  const roles = getUserRoles();
  const activeRole = getActiveRole();

  const [capabilities, setCapabilities] = useState(() => ({
    can_contribute: authenticated && roles.includes('admin_komunitas'),
    is_reviewer: false,
    is_admin_bkpsdm: roles.includes('admin_bkpsdm'),
  }));
  const [loadingCapabilities, setLoadingCapabilities] = useState(authenticated);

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

  return {
    authenticated,
    user,
    roles,
    activeRole,
    capabilities,
    loadingCapabilities,
    canContribute: authenticated && Boolean(capabilities.can_contribute),
    isReviewer: authenticated && Boolean(capabilities.is_reviewer),
    isAdminBkpsdm: authenticated && (roles.includes('admin_bkpsdm') || Boolean(capabilities.is_admin_bkpsdm)),
  };
}

export default useKmsAuth;
