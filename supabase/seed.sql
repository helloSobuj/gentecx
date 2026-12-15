-- ============================================================================
-- seed.sql
-- DEMO / SEED CONTENT ONLY. Safe to run once after migrations on a fresh
-- project so the site isn't empty on first run. Every row here can be
-- identified and removed later by deleting rows created by this script
-- (run it once; re-running is safe because slugs are unique and use
-- ON CONFLICT DO NOTHING).
-- ============================================================================

-- Service categories -----------------------------------------------------
insert into public.service_categories (name, slug, display_order) values
  ('Digital Marketing', 'digital-marketing', 1),
  ('Social Media', 'social-media', 2),
  ('Paid Advertising', 'paid-advertising', 3),
  ('Search / SEO', 'seo', 4),
  ('Content', 'content', 5),
  ('Design & Branding', 'design-branding', 6),
  ('Web & Technology', 'web-technology', 7),
  ('Analytics & Tracking', 'analytics-tracking', 8),
  ('Email & CRM', 'email-crm', 9)
on conflict (slug) do nothing;

-- Services ----------------------------------------------------------------
insert into public.services (category_id, name, slug, description, features, icon, starting_price, display_order)
select c.id, v.name, v.slug, v.description, v.features::jsonb, v.icon, v.starting_price, v.display_order
from (values
  ('digital-marketing', 'Digital Marketing Strategy', 'digital-marketing-strategy', 'A data-backed roadmap that aligns every channel to one growth goal.', '["Market & competitor analysis","Channel prioritization","90-day roadmap"]', 'Target', 800, 1),
  ('digital-marketing', 'Growth Marketing', 'growth-marketing', 'Continuous experimentation across acquisition, activation and retention.', '["Experiment backlog","Funnel instrumentation","Monthly growth reviews"]', 'TrendingUp', 1200, 2),
  ('social-media', 'Social Media Management', 'social-media-management', 'Always-on content, community management and reporting across platforms.', '["Content calendar","Community management","Monthly analytics"]', 'Share2', 450, 1),
  ('social-media', 'Social Media Strategy', 'social-media-strategy', 'Platform-specific positioning and content pillars built around your audience.', '["Audience research","Platform strategy","Content pillars"]', 'Compass', 500, 2),
  ('paid-advertising', 'Meta Ads', 'meta-ads', 'Full-funnel Facebook and Instagram campaigns built for measurable ROAS.', '["Campaign structure","Creative testing","Weekly optimization"]', 'Megaphone', 600, 1),
  ('paid-advertising', 'Google Ads', 'google-ads', 'Search, Shopping and YouTube campaigns engineered around intent.', '["Keyword strategy","Conversion tracking","Bid optimization"]', 'Search', 600, 2),
  ('seo', 'SEO', 'seo', 'Technical, on-page and off-page SEO that compounds organic traffic.', '["Technical audit","Content strategy","Link building"]', 'LineChart', 700, 1),
  ('seo', 'Local SEO', 'local-seo', 'Own the map pack and local search results in your service area.', '["Google Business Profile","Local citations","Review strategy"]', 'MapPin', 400, 2),
  ('content', 'Content Strategy', 'content-strategy', 'Editorial planning that turns content into a demand-generation engine.', '["Content pillars","Editorial calendar","Distribution plan"]', 'FileText', 500, 1),
  ('design-branding', 'Brand Identity', 'brand-identity', 'A distinctive visual identity system built to scale across every channel.', '["Logo & mark","Color & type system","Brand guidelines"]', 'Palette', 1500, 1),
  ('web-technology', 'Website Development', 'website-development', 'Fast, conversion-focused websites built on modern frameworks.', '["Custom design","Next.js build","SEO foundation"]', 'Code2', 2000, 1),
  ('analytics-tracking', 'Marketing Analytics', 'marketing-analytics', 'Server-side tracking and dashboards you can actually trust.', '["GA4 & GTM setup","Conversion API","Custom dashboards"]', 'BarChart3', 500, 1),
  ('email-crm', 'Email Marketing', 'email-marketing', 'Lifecycle email programs that turn subscribers into repeat customers.', '["Automation flows","Segmentation","A/B testing"]', 'Mail', 400, 1)
) as v(cat_slug, name, slug, description, features, icon, starting_price, display_order)
join public.service_categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

-- Packages ------------------------------------------------------------------
insert into public.packages (name, slug, description, monthly_price, setup_fee, deliverables, duration, revision_policy, featured, display_order) values
  ('Starter Growth', 'starter-growth', 'For early-stage businesses ready to build a real digital presence.', 799, 200,
    '["Social media management (2 platforms)","Monthly content calendar","Basic performance report"]', '3-month minimum', '2 rounds per deliverable', false, 1),
  ('Growth Accelerator', 'growth-accelerator', 'Our most popular package: paid media, SEO and content working together.', 1899, 350,
    '["Meta + Google Ads management","SEO (on-page + technical)","Content strategy & creation","Monthly strategy call"]', '6-month minimum', '3 rounds per deliverable', true, 2),
  ('Enterprise Scale', 'enterprise-scale', 'Full-funnel growth partnership with a dedicated account team.', 3999, 500,
    '["Full-service digital marketing","Dedicated account manager","Weekly reporting","Quarterly strategy workshops"]', '12-month minimum', 'Unlimited within scope', false, 3)
on conflict (slug) do nothing;

-- Team members ----------------------------------------------------------
insert into public.team_members (full_name, designation, department, bio, experience_years, skills, rating, featured, display_order) values
  ('Aarav Rahman', 'Chief Executive Officer', 'Leadership', 'Leads Gentecx''s vision and client partnerships across South Asia.', 12, '["Strategy","Leadership","Growth"]', 5.0, true, 1),
  ('Nadia Islam', 'Head of Paid Media', 'Paid Advertising', 'Runs performance media strategy across Meta, Google and TikTok.', 8, '["Meta Ads","Google Ads","Analytics"]', 4.9, true, 2),
  ('Farhan Chowdhury', 'Head of SEO', 'SEO', 'Builds organic growth engines for regional and global clients.', 7, '["Technical SEO","Content Strategy","Link Building"]', 4.8, true, 3),
  ('Tasnim Ahmed', 'Creative Director', 'Design & Branding', 'Shapes brand identity systems for Gentecx''s portfolio of clients.', 9, '["Brand Identity","Art Direction","UI/UX"]', 4.9, true, 4),
  ('Rezaul Karim', 'Lead Full-Stack Engineer', 'Web & Technology', 'Builds the websites and platforms Gentecx clients run on.', 6, '["Next.js","TypeScript","Supabase"]', 4.8, false, 5)
on conflict do nothing;

-- Testimonials ---------------------------------------------------------
insert into public.testimonials (client_name, company, position, review, rating, project_service, featured, testimonial_date) values
  ('Imran Hossain', 'Nexa Retail', 'Marketing Director', 'Gentecx rebuilt our paid media from the ground up. Our ROAS nearly doubled within a quarter.', 5, 'Meta Ads', true, '2025-11-01'),
  ('Sarah Khan', 'Bloom Beauty Co.', 'Founder', 'The team feels like an extension of ours. Reporting is clear and the strategy actually moves the needle.', 5, 'Growth Accelerator', true, '2025-09-15'),
  ('Tanvir Alam', 'FinEdge', 'CEO', 'Our organic traffic tripled in eight months. Gentecx''s SEO team knows exactly what they''re doing.', 5, 'SEO', true, '2025-07-20')
on conflict do nothing;

-- Blog categories & a sample post ---------------------------------------
insert into public.blog_categories (name, slug) values
  ('Strategy', 'strategy'),
  ('SEO', 'seo'),
  ('Paid Media', 'paid-media')
on conflict (slug) do nothing;

insert into public.blog_posts (title, slug, excerpt, content, category_id, status, published_at, reading_time, featured)
select
  'How to Build a Digital Marketing Strategy That Actually Compounds',
  'digital-marketing-strategy-that-compounds',
  'Most marketing plans reset to zero every quarter. Here''s how to build one that keeps paying off.',
  '<p>Most marketing plans reset to zero every quarter. Here is how a compounding strategy is structured, why channel sequencing matters, and how to measure whether your strategy is actually working over time.</p><p>Start with a single growth goal, sequence your channels around it, and build a measurement layer before you spend a single dollar on media.</p>',
  c.id, 'published', now(), 6, true
from public.blog_categories c where c.slug = 'strategy'
on conflict (slug) do nothing;

-- Case study --------------------------------------------------------------
insert into public.case_studies (client_name, industry, project_title, slug, challenge, strategy, solution, execution, results, metrics, services_used, project_duration, featured, status) values
  ('Nexa Retail', 'E-commerce', 'Scaling paid media for a regional retailer', 'nexa-retail-paid-media',
   'Nexa Retail''s paid campaigns were spending heavily with inconsistent returns across seasons.',
   'Rebuilt the account structure around customer lifetime value rather than last-click conversions.',
   'Consolidated fragmented campaigns, introduced server-side conversion tracking, and layered in creative testing.',
   'Rolled out over a 90-day sprint with weekly optimization cycles and a dedicated media buyer.',
   'Within two quarters, Nexa Retail saw a substantial lift in return on ad spend alongside steadier month-over-month revenue.',
   '[{"label":"Leads","value":"+120%"},{"label":"ROAS","value":"+85%"},{"label":"Traffic","value":"+70%"}]'::jsonb,
   '["Meta Ads","Google Ads","Marketing Analytics"]'::jsonb,
   '6 months', true, 'published')
on conflict (slug) do nothing;

-- Sample job opening --------------------------------------------------
insert into public.jobs (title, slug, department, location, employment_type, experience_level, description, responsibilities, requirements, skills, deadline, openings, status) values
  ('Performance Marketing Specialist', 'performance-marketing-specialist', 'Paid Advertising', 'Dhaka, Bangladesh', 'full_time', '2-4 years',
   'Own paid media strategy and execution for a portfolio of Gentecx clients across Meta and Google.',
   '["Plan and manage paid campaigns","Analyze performance and optimize spend","Report results to clients"]'::jsonb,
   '["2+ years running paid campaigns","Strong analytical skills","Excellent written English"]'::jsonb,
   '["Meta Ads Manager","Google Ads","Excel/Sheets"]'::jsonb,
   current_date + interval '45 days', 1, 'published')
on conflict (slug) do nothing;
