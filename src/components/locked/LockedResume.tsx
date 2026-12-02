import { getExperience } from "@/lib/experience";
import { MuscleExplorer } from "@/components/school/MuscleExplorer";
import { MealPlan } from "@/components/school/MealPlan";

/**
 * Renders owner facts from locked JSON. Community contributors may restyle
 * this component and target #locked-resume in CSS — but must not change
 * src/locked/experience.json (enforced by CI checksums).
 */
export function LockedResume() {
  const data = getExperience();

  return (
    <section
      id="locked-resume"
      data-facts="true"
      data-design-id="resume.root"
      data-source-file="src/components/locked/LockedResume.tsx"
      aria-label="Portfolio facts"
    >
      <header data-design-id="hero.header">
        <h1
          data-design-id="hero.title"
          data-fact-id="profile-name"
          data-contribution-id="profile-name-papyrus"
        >
          {data.profile.name}
        </h1>
        <p data-design-id="hero.tagline" data-fact-id="profile-tagline">
          {data.profile.tagline}
        </p>
        <p
          className="locked-resume-links"
          data-design-id="hero.links"
          data-contribution-id="profile-links"
        >
          {data.profile.links.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              data-design-id={`hero.link.${i}`}
              data-fact-id={`profile-link-${i}`}
              data-contribution-id="profile-links"
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
            </a>
          ))}
        </p>
      </header>

      <section id="about" data-design-id="about.section">
        <h2 data-design-id="about.heading">About</h2>
        <p data-design-id="about.body" data-fact-id="about">
          {data.about}
        </p>
      </section>

      <section id="experience" data-design-id="experience.section">
        <h2 data-design-id="experience.heading">Experience</h2>
        <ul>
          {data.experience.map((item) => (
            <li
              key={item.id}
              data-design-id={`experience.card.${item.id}`}
              data-fact-id={item.id}
            >
              <div className="locked-resume-row">
                <h3>{item.title}</h3>
                <time dateTime={item.period.start}>{item.period.label}</time>
              </div>
              <p>{item.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="education" data-design-id="education.section">
        <h2 data-design-id="education.heading">Education</h2>
        <ul>
          {data.education.map((item) => (
            <li
              key={item.id}
              data-design-id={`education.card.${item.id}`}
              data-fact-id={item.id}
            >
              <h3>{item.title}</h3>
              {item.details.map((detail, i) => (
                <p key={i}>{detail}</p>
              ))}
            </li>
          ))}
        </ul>
      </section>

      <section id="certifications" data-design-id="certifications.section">
        <h2 data-design-id="certifications.heading">Certifications</h2>
        <ul>
          {data.certifications.map((item) => (
            <li
              key={item.id}
              data-design-id={`certifications.item.${item.id}`}
              data-fact-id={item.id}
            >
              <h3>{item.title}</h3>
              <p>{item.issuer}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="school-work" data-design-id="schoolwork.section">
        <h2 data-design-id="schoolwork.heading">School work</h2>
        <div className="locked-resume-works">
          {data.schoolWork.map((work) => (
            <article key={work.id} className="locked-resume-work" data-fact-id={work.id}>
              <div className="locked-resume-row">
                <h3>{work.title}</h3>
                <span className="locked-resume-meta">{work.course}</span>
              </div>
              <p className="locked-resume-meta">{work.kind}</p>
              <p>{work.summary}</p>
              {"muscles" in work && work.muscles ? <MuscleExplorer muscles={work.muscles} /> : null}
              {"days" in work && work.days ? (
                <MealPlan days={work.days} targets={work.targets} foodSources={work.foodSources} />
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section id="developing" data-design-id="developing.section">
        <h2 data-design-id="developing.heading">Areas I&apos;m developing</h2>
        <ul className="locked-resume-grid">
          {data.developing.map((item) => (
            <li
              key={item.id}
              className="locked-resume-card locked-resume-track"
              data-design-id={`developing.item.${item.id}`}
              data-fact-id={item.id}
            >
              <div className="locked-resume-track-head">
                <h3>{item.area}</h3>
                <span className="locked-resume-meta">
                  {item.done.length} done · 1 next
                </span>
              </div>
              <div
                className="locked-resume-track-bar"
                role="img"
                aria-label={`${item.done.length} of ${item.done.length + 1} steps done`}
              >
                {item.done.map((_, i) => (
                  <span key={i} className="is-done" />
                ))}
                <span />
              </div>
              <ul className="locked-resume-checklist">
                {item.done.map((step) => (
                  <li key={step} className="is-done">
                    {step}
                  </li>
                ))}
                <li className="is-next">{item.next}</li>
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section id="projects" data-design-id="projects.section">
        <h2 data-design-id="projects.heading">Projects</h2>
        <ul className="locked-resume-grid">
          {data.projects.map((project) => (
            <li
              key={project.id}
              className="locked-resume-card"
              data-design-id={`projects.card.${project.id}`}
              data-fact-id={project.id}
            >
              <h3>
                {"href" in project && project.href ? (
                  <a href={project.href}>{project.name}</a>
                ) : (
                  project.name
                )}
              </h3>
              <p>{project.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="skills" data-design-id="skills.section">
        <h2 data-design-id="skills.heading">Skills</h2>
        <ul className="locked-resume-skills">
          {data.skills.map((skill, i) => {
            const [group, items] = skill.includes(":") ? skill.split(/:\s*/, 2) : ["", skill];
            return (
              <li key={i} data-design-id={`skills.item.${i}`} data-fact-id={`skill-${i}`}>
                {group ? <span className="locked-resume-skill-group">{group}</span> : null}
                <span>{items}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="strengths" data-design-id="strengths.section">
        <h2 data-design-id="strengths.heading">Strengths</h2>
        <ul className="locked-resume-grid">
          {data.strengths.map((item) => (
            <li
              key={item.id}
              className="locked-resume-card"
              data-design-id={`strengths.item.${item.id}`}
              data-fact-id={item.id}
            >
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="growth" data-design-id="growth.section">
        <h2 data-design-id="growth.heading">Weaknesses &amp; plan</h2>
        <ul>
          {data.growth.map((item) => (
            <li key={item.id} data-design-id={`growth.item.${item.id}`} data-fact-id={item.id}>
              <h3>{item.weakness}</h3>
              <p className="locked-resume-plan">
                <span className="locked-resume-plan-label">Plan</span> {item.plan}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="extracurriculars" data-design-id="extracurriculars.section">
        <h2 data-design-id="extracurriculars.heading">Extracurriculars</h2>
        <ul>
          {data.extracurriculars.map((item) => (
            <li
              key={item.id}
              data-design-id={`extracurriculars.item.${item.id}`}
              data-fact-id={item.id}
            >
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="goals" data-design-id="goals.section">
        <h2 data-design-id="goals.heading">Goals</h2>
        <ul>
          {data.goals.map((item) => (
            <li key={item.id} data-design-id={`goals.item.${item.id}`} data-fact-id={item.id}>
              <div className="locked-resume-row">
                <h3>{item.goal}</h3>
                <span className="locked-resume-meta">{item.horizon}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="contact" data-design-id="contact.section">
        <h2 data-design-id="contact.heading">Contact</h2>
        <ul>
          {data.contact.map((item) => (
            <li
              key={item.href}
              data-design-id={`contact.${item.label.toLowerCase()}`}
              data-fact-id={`contact-${item.label.toLowerCase()}`}
            >
              {item.label}: <a href={item.href}>{item.value}</a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
