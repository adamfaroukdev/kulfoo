# KULFOO

**Eat smarter. Live better.**

KULFOO is a food-management project I'm building to make everyday food decisions a little easier.

The idea is simple: managing food shouldn't be limited to counting calories or writing a grocery list. It should bring everything together — what you eat, what you buy, what you have at home, and how much you spend.

I want KULFOO to help people plan their meals, understand their nutrition, manage their kitchen inventory, and make better use of their food without making everyday life more complicated.

I'm starting with Morocco in mind, with local food, familiar ingredients, and realistic grocery budgets, but the long-term goal is to build something that can be useful internationally.

## What I want to build

KULFOO is being developed around a few connected areas:

- **Meal Planning** — Plan meals for the week, organize recipes, and decide what to cook.
- **Nutrition** — Keep track of daily food intake, calories, and nutritional goals.
- **Groceries & Budget** — Organize shopping lists, estimate grocery costs, and stay within a budget.
- **My Kitchen** — Keep track of ingredients in the pantry, fridge, and freezer, including expiry dates.
- **Recipes** — Discover, organize, and manage meals and their ingredients.
- **Insights** — Understand food habits, spending, and nutrition over time.

The idea is for these areas to work together rather than feel like separate tools.

For example, a meal plan should be able to inform your grocery list, while your existing kitchen inventory should help you decide what to cook next.

## Current progress

The project is still in its early development stage.

The current version includes:

- A responsive dashboard and navigation system.
- Supabase email/password authentication with protected application routes and email confirmation.
- Adaptive onboarding that saves goals and optional profile information for signed-in users.
- KULFOO's initial visual identity and branding.
- Dashboard sections for nutrition, hydration, grocery spending, meals, and kitchen inventory.
- Interactive ingredient and meal forms.
- Basic form validation and local demonstration data.
- React Router navigation.
- Automated tests with Vitest and React Testing Library.

Some sections, including Meal Planning, Nutrition, Groceries, and My Kitchen, are currently placeholders. Dashboard figures and quick-action changes use sample data; onboarding preferences are saved to Supabase.

There's still a lot to build. I'm developing the foundation first before moving into the actual product features.

## Tech stack

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Supabase Auth
- Vitest
- React Testing Library

## Running locally

Make sure you have Node.js and npm installed.

Configure the Supabase project URL and publishable key in an ignored local environment file:

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

In Supabase Auth settings, enable email confirmations and add the local and deployed `/auth/callback` and `/auth/reset-password` URLs to the allowed redirect URLs. Configure the password policy to require at least 8 characters, lowercase and uppercase letters, and a digit. Never use a service-role key in the browser.

Apply the versioned SQL migrations in `supabase/migrations/` in order to create the profile, preferences, optional nutrition, and policy acceptance structures with row-level security before using onboarding and account signup. The Terms of Service and Privacy Policy routes currently contain clearly marked placeholders; replace them with reviewed legal content before production.

```bash
git clone https://github.com/adamfaroukdev/kulfoo.git
cd kulfoo
npm install
npm run dev
```

### Available commands

```bash
npm run dev
npm run test
npm run test:watch
npm run typecheck
npm run lint
npm run build
```

## A bit about the project

KULFOO started as an idea to bring food, nutrition, grocery planning, and kitchen organization into one place.

I'm building it as an independent project while studying IT development, using it as an opportunity to improve my skills, experiment with technologies, and learn how to develop a product from the ground up.

This is a work in progress, and I'll be sharing its development here.

---

**KULFOO — Eat smarter. Live better.**