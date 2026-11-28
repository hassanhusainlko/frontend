import { api } from "../../app/api";

const mapProfileFromApi = (p) => ({
  userType: p.user_type,
  mobileNumber: p.mobile_number,
  whatsappNumber: p.whatsapp_number,
  country: p.country,
  highestDegree: p.highest_degree,
  institute: p.institute,
  company: p.company,
  jobTitle: p.job_title,
});

const mapProfileToApi = (p) => ({
  user_type: p.userType,
  mobile_number: p.mobileNumber,
  whatsapp_number: p.whatsappNumber,
  country: p.country,
  highest_degree: p.highestDegree,
  institute: p.institute,
  company: p.company,
  job_title: p.jobTitle,
});

export const profileApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // GET /profile/me/ — 404 means the profile hasn't been created yet
    getProfile: builder.query({
      query: () => "/profile/me/",
      providesTags: ["Profile"],
      transformResponse: mapProfileFromApi,
    }),

    createProfile: builder.mutation({
      query: (profileData) => ({
        url: "/profile/me/",
        method: "POST",
        body: mapProfileToApi(profileData),
      }),
      transformResponse: mapProfileFromApi,
      invalidatesTags: ["Profile"],
    }),

    updateProfile: builder.mutation({
      query: (partialProfile) => ({
        url: "/profile/me/",
        method: "PATCH",
        body: mapProfileToApi(partialProfile),
      }),
      transformResponse: mapProfileFromApi,
      invalidatesTags: ["Profile"],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useLazyGetProfileQuery,
  useCreateProfileMutation,
  useUpdateProfileMutation,
} = profileApi;
