module Api
  module V1
    class HealthController < ApplicationController
      skip_before_action :authenticate_request

      def show
        render json: {
          status: "ok",
          service: "autoclaim-backend",
          version: "1.0.0",
          timestamp: Time.current.iso8601
        }
      end
    end
  end
end
