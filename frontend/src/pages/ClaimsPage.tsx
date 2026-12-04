import { useCallback, useEffect, useState } from 'react';
import {
  approveClaim,
  getIncomingClaims,
  getMyClaims,
  rejectClaim,
} from '../api/claims';
import type { Claim } from '../types';

const STATUS_LABEL: Record<Claim['status'], string> = {
  PENDING: 'Diproses',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
};

/**
 * TODO (UI Figma — "Temu.in — Klaim Barang / Desktop"):
 * Tampilkan seksi "Klaim yang diajukan" & seksi "Klaim masuk" lengkap dengan badge
 * Diproses/Disetujui/Ditolak serta tombol Setujui & Tolak.
 */
export function ClaimsPage() {
  const [myClaims, setMyClaims] = useState<Claim[]>([]);
  const [incomingClaims, setIncomingClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(() => {
    setLoading(true);
    void Promise.all([getMyClaims(), getIncomingClaims()])
      .then(([mine, incoming]) => {
        setMyClaims(mine);
        setIncomingClaims(incoming);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleApprove(claimId: number) {
    await approveClaim(claimId);
    loadAll();
  }

  async function handleReject(claimId: number) {
    await rejectClaim(claimId);
    loadAll();
  }

  return (
    <section>
      <h1>Klaim Barang</h1>
      <p>Pantau pengajuan dan kelola klaim terhadap laporan Anda.</p>

      {loading ? (
        <p>Memuat klaim...</p>
      ) : (
        <>
          <h2>Klaim yang diajukan</h2>
          {myClaims.length === 0 ? (
            <p>Belum ada klaim yang diajukan.</p>
          ) : (
            <ul>
              {myClaims.map((claim) => (
                <li key={claim.id}>
                  <strong>{claim.item?.name}</strong> —{' '}
                  <span>[{STATUS_LABEL[claim.status]}]</span>:{' '}
                  {claim.proofDescription}
                </li>
              ))}
            </ul>
          )}

          <h2>Klaim masuk</h2>
          {incomingClaims.length === 0 ? (
            <p>Belum ada klaim masuk terhadap laporan Anda.</p>
          ) : (
            <ul>
              {incomingClaims.map((claim) => (
                <li key={claim.id}>
                  <strong>{claim.item?.name}</strong> (oleh{' '}
                  {claim.claimant?.name}) —{' '}
                  <span>[{STATUS_LABEL[claim.status]}]</span>:{' '}
                  {claim.proofDescription}{' '}
                  {claim.status === 'PENDING' && (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleApprove(claim.id)}
                      >
                        Setujui
                      </button>{' '}
                      <button
                        type="button"
                        onClick={() => void handleReject(claim.id)}
                      >
                        Tolak
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
