import { defineEventHandler, deleteCookie } from 'h3';

export default defineEventHandler(async (event) => {
  deleteCookie(event, 'pharmahub_session', {
    path: '/'
  });

  deleteCookie(event, 'pharmahub_role', {
    path: '/'
  });

  return {
    success: true
  };
});
