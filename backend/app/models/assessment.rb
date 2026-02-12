class Assessment < ApplicationRecord
  belongs_to :user
  has_many :damages, dependent: :destroy
  has_one_attached :original_image
  has_one_attached :annotated_image

  validates :status, inclusion: { in: %w[pending processing done failed] }

  enum status: {
    pending: "pending",
    processing: "processing",
    done: "done",
    failed: "failed"
  }

  def calculate_totals!
    self.total_estimated_min = damages.sum(:estimated_min)
    self.total_estimated_max = damages.sum(:estimated_max)
    save!
  end

  def original_image_url
    return nil unless original_image.attached?
    Rails.application.routes.url_helpers.rails_blob_url(original_image, host: ENV.fetch("APP_HOST", "http://localhost:3001"))
  end

  def annotated_image_url
    return nil unless annotated_image.attached?
    Rails.application.routes.url_helpers.rails_blob_url(annotated_image, host: ENV.fetch("APP_HOST", "http://localhost:3001"))
  end
end
