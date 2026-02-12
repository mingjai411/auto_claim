class User < ApplicationRecord
  has_secure_password
  has_many :assessments, dependent: :destroy

  validates :email, presence: true, uniqueness: true,
            format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :password, length: { minimum: 6 }, if: :password_digest_changed?
  validates :role, inclusion: { in: %w[user admin] }

  enum role: { user: "user", admin: "admin" }

  before_validation :set_default_role, on: :create

  def generate_jwt
    payload = {
      user_id: id,
      email: email,
      role: role,
      exp: 24.hours.from_now.to_i
    }
    JWT.encode(payload, jwt_secret, "HS256")
  end

  def self.decode_jwt(token)
    decoded = JWT.decode(token, jwt_secret, true, algorithm: "HS256")
    decoded.first
  rescue JWT::DecodeError, JWT::ExpiredSignature
    nil
  end

  def self.jwt_secret
    ENV.fetch("JWT_SECRET") { "default_jwt_secret" }
  end

  private

  def jwt_secret
    self.class.jwt_secret
  end

  def set_default_role
    self.role ||= "user"
  end
end
