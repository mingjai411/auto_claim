class ApplicationController < ActionController::API
  before_action :authenticate_request

  private

  def authenticate_request
    header = request.headers["Authorization"]
    token = header&.split(" ")&.last

    if token.nil?
      render json: { error: "Missing authorization token" }, status: :unauthorized
      return
    end

    decoded = User.decode_jwt(token)
    if decoded.nil?
      render json: { error: "Invalid or expired token" }, status: :unauthorized
      return
    end

    @current_user = User.find_by(id: decoded["user_id"])
    unless @current_user
      render json: { error: "User not found" }, status: :unauthorized
    end
  end

  def require_admin!
    unless @current_user&.admin?
      render json: { error: "Admin access required" }, status: :forbidden
    end
  end
end
