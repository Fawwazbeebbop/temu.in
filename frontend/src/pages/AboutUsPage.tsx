import styles from '../styles/AboutUsPage.module.css';

interface TeamMember {
  name: string;
  role: string;
  initials: string;
  toneClass: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Fawwaz Maulana',
    role: 'Front-End',
    initials: 'FM',
    toneClass: styles.avatarBlue,
  },
  {
    name: 'M. Bintang Rayhan Fahrezy',
    role: 'UI/UX',
    initials: 'MB',
    toneClass: styles.avatarIndigo,
  },
  {
    name: 'Ida Bagus Pranandia Tantra',
    role: 'QA',
    initials: 'IB',
    toneClass: styles.avatarSky,
  },
  {
    name: 'M. Ihsan Firjatullah Al Khasaf',
    role: 'Back-End',
    initials: 'MI',
    toneClass: styles.avatarWarm,
  },
];

export function AboutUsPage() {
  return (
    <div className={styles.page}>
      <section className={styles.heroCard} aria-labelledby="about-us-heading">
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>
            Tentang Kami · Komputasi Awan Terdistribusi
          </p>
          <h1 id="about-us-heading" className={styles.title}>
            Tim Pengembang temu.in
          </h1>
          <p className={styles.subtitle}>
            temu.in dirancang untuk membantu civitas kampus melaporkan barang
            hilang maupun ditemukan serta memverifikasi klaim kepemilikan secara
            cepat, aman, dan terstruktur.
          </p>
        </div>
      </section>

      <section className={styles.teamSection} aria-label="Daftar tim pengembang">
        <div className={styles.teamRow}>
          {TEAM_MEMBERS.map((member) => (
            <article key={member.name} className={styles.memberCard}>
              <div
                className={`${styles.avatar} ${member.toneClass}`}
                aria-hidden="true"
              >
                {member.initials}
              </div>

              <div className={styles.memberBody}>
                <h2 className={styles.memberName}>{member.name}</h2>
                <span className={styles.roleBadge}>{member.role}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
