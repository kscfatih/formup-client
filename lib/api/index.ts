// Export all API endpoints
export { authApi } from './endpoints/auth';
export { salonApi } from './endpoints/salon';
export { studentApi } from './endpoints/student';
export { trainerApi } from './endpoints/trainer';
export { classApi, parseApiDate, getEffectiveClassStart } from './endpoints/class';
export { workoutApi } from './endpoints/workout';
export { foodApi } from './endpoints/food';
export { packageApi } from './endpoints/package';
export { mealsApi } from './endpoints/meals';
export { notificationsApi } from './endpoints/notifications';
export { goalsApi } from './endpoints/goals';
export { pushApi } from './endpoints/push';
export { systemSettingsApi } from './endpoints/settings';

// Export client and token service
export { default as apiClient, TokenService } from './client';


