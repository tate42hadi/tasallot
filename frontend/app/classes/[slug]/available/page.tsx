import { notFound } from 'next/navigation';
import AvailableClassesView from '@/app/_views/AvailableClassesView';
import { JsonLd } from '@/components/site/JsonLd';
import { fetchCourseCards } from '@/lib/course-cards';
import { DEPARTMENTS, isDepartment, type Department } from '@/lib/class-sessions';
import { breadcrumbSchema, buildMetadata, courseSchema } from '@/lib/seo';

const DEPARTMENT_INFO: Record<Department, { title: string; description: string }> = {
  english: {
    title: 'English',
    description: 'Every English class at Tasallot Educational Center that is running or about to start.',
  },
  computer: {
    title: 'Computer',
    description: 'Every computer class at Tasallot Educational Center that is running or about to start.',
  },
  german: {
    title: 'German',
    description: 'Every German class (A1 to C2) at Tasallot Educational Center that is running or about to start.',
  },
};

export async function generateStaticParams() {
  const cards = await fetchCourseCards();
  return [...DEPARTMENTS.map((slug) => ({ slug })), ...cards.map((course) => ({ slug: course.slug }))];
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  if (isDepartment(params.slug)) {
    const info = DEPARTMENT_INFO[params.slug];
    return buildMetadata({
      title: `Available ${info.title} Classes in Herat: Schedule and Availability`,
      description: `${info.description} See class times, capacity, enrolled students, fees in Afs and remaining duration for boys and girls.`,
      path: `/classes/${params.slug}/available`,
    });
  }
  const course = (await fetchCourseCards()).find((card) => card.slug === params.slug);
  if (!course) return {};
  return buildMetadata({
    title: `${course.title} Classes in Herat: Schedule and Availability`,
    description: `Ongoing and upcoming ${course.title} classes at Tasallot Educational Center in Herat, with class times, capacity, enrolled students and remaining duration for boys and girls.`,
    path: `/classes/${course.slug}/available`,
  });
}

export default async function Page({ params }: { params: { slug: string } }) {
  if (isDepartment(params.slug)) {
    const info = DEPARTMENT_INFO[params.slug];
    const path = `/classes/${params.slug}/available`;
    return (
      <>
        <JsonLd
          data={breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Courses', path: '/classes' },
            { name: `${info.title} classes`, path },
          ])}
        />
        <AvailableClassesView slug={params.slug} course={null} />
      </>
    );
  }

  const course = (await fetchCourseCards()).find((card) => card.slug === params.slug);
  if (!course) notFound();
  const path = `/classes/${course.slug}/available`;
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Courses', path: '/classes' },
            { name: course.title, path },
          ]),
          courseSchema({
            name: course.title,
            description: course.description,
            path,
            instructor: course.teacher?.name,
          }),
        ]}
      />
      <AvailableClassesView slug={course.slug} course={course} />
    </>
  );
}
