# Battery Insurance Frontend

Frontend for the Zhongruibao battery insurance business system, prepared for formal operations launch.

## Routes

- `/login`: role-oriented sign-in entry
- `/dashboard`: executive and operational overview
- `/policies`: search and export workspace
- `/batteries`: anomaly monitoring and SOH flow
- `/services`: packages and dispatch operations
- `/reports`: report presets and integration readiness
- `/access`: hierarchy and permission rules

## Notes

- The project follows the `web-project-stack` direction with Next.js App Router and Tailwind CSS v4 conventions.
- Mock data currently mirrors the expected operational modules and query dimensions.
- Backend, Hono routes, and Supabase wiring are not connected yet, and can be integrated in the next stage for production rollout.
