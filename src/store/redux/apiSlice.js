import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { showToast } from '../../utils/toast.js'

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token
    if (token) {
      headers.set('authorization', `Bearer ${token}`)
    }
    return headers
  },
})

const baseQueryWithForbiddenHandler = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions)
  if (result.error?.status === 403) {
    const url = typeof args === 'string' ? args : args?.url
    const role = api.getState().auth.user?.role
    const isAuthEndpoint = url === '/auth/admin/login' || url === '/auth/me'
    if (!isAuthEndpoint && (role === 'admin' || role === 'staff')) {
      showToast(result.error?.data?.message || "You don't have permission to do that", 'error')
      api.dispatch(apiSlice.util.invalidateTags(['Me']))
    }
  }
  return result
}

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithForbiddenHandler,
  tagTypes: ['Blog', 'Portfolio', 'Review', 'Job', 'Application', 'Staff', 'Activity', 'Me'],
  endpoints: (builder) => ({
    // ── Auth Endpoints ─────────────────────────────────────────────────────
    registerUser: builder.mutation({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    loginUser: builder.mutation({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    adminLogin: builder.mutation({
      query: (body) => ({ url: '/auth/admin/login', method: 'POST', body }),
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['Me'],
    }),

    // ── Blog Endpoints ─────────────────────────────────────────────────────
    getBlogs: builder.query({
      query: () => '/blogs',
      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Blog', id: _id })), { type: 'Blog', id: 'LIST' }]
          : [{ type: 'Blog', id: 'LIST' }],
    }),

    getBlogById: builder.query({
      query: (id) => `/blogs/${id}`,
      providesTags: (result, error, id) => [{ type: 'Blog', id }],
    }),

    createBlog: builder.mutation({
      query: (body) => ({ url: '/blogs', method: 'POST', body }),
      invalidatesTags: [{ type: 'Blog', id: 'LIST' }, { type: 'Activity', id: 'LIST' }],
    }),

    // Admin: blog post edit karna
    updateBlog: builder.mutation({
      query: ({ id, body }) => ({ url: `/blogs/${id}`, method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Blog', id },
        { type: 'Blog', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),

    // Admin: blog post delete karna
    deleteBlog: builder.mutation({
      query: (id) => ({ url: `/blogs/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [
        { type: 'Blog', id },
        { type: 'Blog', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),

    // Like/unlike toggle — server hi source of truth hai (likes count + likedByUser),
    // isliye optimistic +1 patch hata kar seedha tags invalidate kar rahe hain taaki
    // list aur detail dono jagah sahi state refetch ho jaye.
    likeBlog: builder.mutation({
      query: (id) => ({ url: `/blogs/${id}/like`, method: 'POST' }),
      invalidatesTags: (result, error, id) => [
        { type: 'Blog', id },
        { type: 'Blog', id: 'LIST' },
      ],
    }),

    addComment: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/blogs/${id}/comment`, method: 'POST', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Blog', id }],
    }),

    // ── Portfolio Endpoints ────────────────────────────────────────────────
    getPortfolio: builder.query({
      query: () => '/portfolio',
      providesTags: (result) =>
        result
          ? [
            ...result.map(({ _id }) => ({ type: 'Portfolio', id: _id })),
            { type: 'Portfolio', id: 'LIST' },
          ]
          : [{ type: 'Portfolio', id: 'LIST' }],
    }),

    getPortfolioById: builder.query({
      query: (id) => `/portfolio/${id}`,
      providesTags: (result, error, id) => [{ type: 'Portfolio', id }],
    }),

    createPortfolio: builder.mutation({
      query: (body) => ({ url: '/portfolio', method: 'POST', body }),
      invalidatesTags: [{ type: 'Portfolio', id: 'LIST' }, { type: 'Activity', id: 'LIST' }],
    }),

    // Admin: portfolio project edit karna
    updatePortfolio: builder.mutation({
      query: ({ id, body }) => ({ url: `/portfolio/${id}`, method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Portfolio', id },
        { type: 'Portfolio', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),

    // Admin: portfolio project delete karna
    deletePortfolio: builder.mutation({
      query: (id) => ({ url: `/portfolio/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [
        { type: 'Portfolio', id },
        { type: 'Portfolio', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),

    // ── Review Endpoints ───────────────────────────────────────────────────
    getReviews: builder.query({
      query: ({ page = 1, limit = 6 } = {}) => `/reviews?page=${page}&limit=${limit}`,
      providesTags: (result) =>
        result?.reviews
          ? [
              ...result.reviews.map(({ _id }) => ({ type: 'Review', id: _id })),
              { type: 'Review', id: 'LIST' },
            ]
          : [{ type: 'Review', id: 'LIST' }],
    }),

    createReview: builder.mutation({
      query: (body) => ({ url: '/reviews', method: 'POST', body }),
      invalidatesTags: [{ type: 'Review', id: 'LIST' }],
    }),

    // Admin: review delete karna
    deleteReview: builder.mutation({
      query: (id) => ({ url: `/reviews/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Review', id: 'LIST' }, { type: 'Activity', id: 'LIST' }],
    }),

    // ── Chat Endpoint ──────────────────────────────────────────────────────
    sendChatMessage: builder.mutation({
      query: (body) => ({ url: '/chat', method: 'POST', body }),
    }),

    // ── Job Endpoints ──────────────────────────────────────────────────────
    getJobs: builder.query({
      query: () => '/jobs',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: 'Job', id: _id })),
              { type: 'Job', id: 'LIST' },
            ]
          : [{ type: 'Job', id: 'LIST' }],
    }),
    getAllJobsAdmin: builder.query({
      query: () => '/jobs/admin/all',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: 'Job', id: _id })),
              { type: 'Job', id: 'LIST' },
            ]
          : [{ type: 'Job', id: 'LIST' }],
    }),
    getJobById: builder.query({
      query: (id) => `/jobs/${id}`,
      providesTags: (result, error, id) => [{ type: 'Job', id }],
    }),
    createJob: builder.mutation({
      query: (body) => ({ url: '/jobs', method: 'POST', body }),
      invalidatesTags: [{ type: 'Job', id: 'LIST' }, { type: 'Activity', id: 'LIST' }],
    }),
    updateJob: builder.mutation({
      query: ({ id, body }) => ({ url: `/jobs/${id}`, method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Job', id },
        { type: 'Job', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),
    deleteJob: builder.mutation({
      query: (id) => ({ url: `/jobs/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [
        { type: 'Job', id },
        { type: 'Job', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),

    // ── Application Endpoints ──────────────────────────────────────────────
    applyToJob: builder.mutation({
      query: ({ jobId, body }) => ({ url: `/applications/apply/${jobId}`, method: 'POST', body }),
      // Invalidate Application LIST so admin dashboard updates, though this is public
      invalidatesTags: [{ type: 'Application', id: 'LIST' }],
    }),
    getApplications: builder.query({
      query: (params) => {
        let qs = ''
        if (params) {
          const search = new URLSearchParams()
          if (params.job) search.append('job', params.job)
          if (params.status) search.append('status', params.status)
          qs = search.toString() ? `?${search.toString()}` : ''
        }
        return `/applications${qs}`
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: 'Application', id: _id })),
              { type: 'Application', id: 'LIST' },
            ]
          : [{ type: 'Application', id: 'LIST' }],
    }),
    getApplicationById: builder.query({
      query: (id) => `/applications/${id}`,
      providesTags: (result, error, id) => [{ type: 'Application', id }],
    }),
    updateApplicationStatus: builder.mutation({
      query: ({ id, status }) => ({ url: `/applications/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Application', id },
        { type: 'Application', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),
    deleteApplication: builder.mutation({
      query: (id) => ({ url: `/applications/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [
        { type: 'Application', id },
        { type: 'Application', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),

    // ── Super-Admin Staff & Activity Endpoints ─────────────────────────────
    getPermissionsCatalog: builder.query({
      query: () => '/admin/permissions-catalog',
    }),
    getStaff: builder.query({
      query: () => '/admin/staff',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: 'Staff', id: _id })),
              { type: 'Staff', id: 'LIST' },
            ]
          : [{ type: 'Staff', id: 'LIST' }],
    }),
    createStaff: builder.mutation({
      query: (body) => ({ url: '/admin/staff', method: 'POST', body }),
      invalidatesTags: [{ type: 'Staff', id: 'LIST' }, { type: 'Activity', id: 'LIST' }],
    }),
    updateStaff: builder.mutation({
      query: ({ id, body }) => ({ url: `/admin/staff/${id}`, method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Staff', id },
        { type: 'Staff', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),
    deleteStaff: builder.mutation({
      query: (id) => ({ url: `/admin/staff/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [
        { type: 'Staff', id },
        { type: 'Staff', id: 'LIST' },
        { type: 'Activity', id: 'LIST' },
      ],
    }),
    getActivity: builder.query({
      query: (params = {}) => {
        const search = new URLSearchParams()
        Object.entries(params).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== '') {
            search.append(key, String(val))
          }
        })
        const qs = search.toString()
        return `/admin/activity${qs ? `?${qs}` : ''}`
      },
      providesTags: [{ type: 'Activity', id: 'LIST' }],
    }),
    getActivitySummary: builder.query({
      query: ({ days = 30, tzOffset = new Date().getTimezoneOffset() } = {}) =>
        `/admin/activity/summary?days=${days}&tzOffset=${tzOffset}`,
      providesTags: [{ type: 'Activity', id: 'LIST' }],
    }),
    getUsers: builder.query({
      query: ({ search = '', page = 1, limit = 20 } = {}) => {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (search) params.append('search', search)
        return `/admin/users?${params.toString()}`
      },
    }),
  }),
})

export const {
  useRegisterUserMutation,
  useLoginUserMutation,
  useAdminLoginMutation,
  useGetMeQuery,
  useGetBlogsQuery,
  useGetBlogByIdQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useLikeBlogMutation,
  useAddCommentMutation,
  useGetPortfolioQuery,
  useGetPortfolioByIdQuery,
  useCreatePortfolioMutation,
  useUpdatePortfolioMutation,
  useDeletePortfolioMutation,
  useGetReviewsQuery,
  useCreateReviewMutation,
  useDeleteReviewMutation,
  useSendChatMessageMutation,
  useGetJobsQuery,
  useGetAllJobsAdminQuery,
  useGetJobByIdQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,
  useApplyToJobMutation,
  useGetApplicationsQuery,
  useGetApplicationByIdQuery,
  useUpdateApplicationStatusMutation,
  useDeleteApplicationMutation,
  useGetPermissionsCatalogQuery,
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation,
  useGetActivityQuery,
  useGetActivitySummaryQuery,
  useGetUsersQuery,
} = apiSlice
