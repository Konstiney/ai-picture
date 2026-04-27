from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, func, Text, Boolean
from sqlalchemy.orm import relationship
from app.database import Base


class Image(Base):
    __tablename__ = "images"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    prompt = Column(Text, nullable=False)
    generation_type = Column(String(20), default="text2image")
    original_key = Column(String(255), nullable=False)
    thumbnail_key = Column(String(255))
    width = Column(Integer)
    height = Column(Integer)
    file_size = Column(Integer)
    is_favorite = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 关系
    user = relationship("User", back_populates="images")

    def to_dict(self, include_urls: bool = False, minio_service=None):
        data = {
            "id": self.id,
            "prompt": self.prompt,
            "generation_type": self.generation_type,
            "width": self.width,
            "height": self.height,
            "file_size": self.file_size,
            "is_favorite": self.is_favorite,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

        if include_urls and minio_service:
            data["original_url"] = minio_service.get_presigned_url(self.original_key)
            if self.thumbnail_key:
                data["thumbnail_url"] = minio_service.get_presigned_url(self.thumbnail_key)

        return data
