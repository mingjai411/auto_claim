class CreateAssessments < ActiveRecord::Migration[7.1]
  def change
    create_table :assessments do |t|
      t.references :user, null: false, foreign_key: true
      t.string :status, null: false, default: "pending"
      t.decimal :total_estimated_min, precision: 10, scale: 2
      t.decimal :total_estimated_max, precision: 10, scale: 2
      t.timestamps
    end
    add_index :assessments, :status
  end
end
