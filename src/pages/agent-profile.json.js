import home from '../../content/editorial-home.json' with { type: 'json' };
import site from '../../content/site.json' with { type: 'json' };
import brief from '../../content/contract-brief.json' with { type: 'json' };

export function GET() {
 const canonical = path => new URL(path, 'https://ilstarno.github.io').href;
 const contact = { label: site.footer.contact, url: site.footer.contactUrl };
 const profile = {
  name: 'Indrit Zeqiri',
  description: 'Application architecture, scalable software systems, enterprise integration and communications engineering.',
  professionalFocus: ['Application architecture', 'Scalable systems', 'Enterprise integration', 'Connectivity', 'PBX', 'VoIP', 'SIP'],
  industryExperience: ['Postal services and logistics', 'Telecommunications', 'Enterprise operations', 'Digital identity', 'Education'],
  about: canonical('/about/'),
  contact,
  navigation: site.navigation,
  links: site.footer.groups.flatMap(group => group.links),
  products: home.projects.map(project => ({ ...project, examplesAreIllustrative: true })),
  news: home.news,
  contractBrief: {
   summary: brief.summary,
   areas: brief.areas.map(area => ({ ...area, evidence: canonical(area.evidence) })),
   work: canonical('/work/'),
   writing: { technical: canonical('/blog/'), personal: canonical('/personal/') },
   contact,
   nextStep: brief.nextStep
  }
 };
 return Response.json(profile);
}
