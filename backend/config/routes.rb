Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      # Health check
      get "health", to: "health#show"

      # Auth
      post "auth/register", to: "auth#register"
      post "auth/login", to: "auth#login"
      post "auth/forgot_password", to: "auth#forgot_password"

      # Profile
      get "profile", to: "profiles#show"
      patch "profile", to: "profiles#update"

      # Assessments
      resources :assessments, only: [:index, :show, :create]

      # Admin
      namespace :admin do
        get "assessments", to: "assessments#index"
        get "stats", to: "stats#show"
      end
    end
  end

  # ActiveStorage routes
  direct :rails_blob do |blob|
    route_for(:rails_service_blob, blob.signed_id, blob.filename)
  end
end
