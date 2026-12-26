package com.centralis.api.documents;

import com.centralis.api.error.ApiException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/** Stores PDFs on disk as {dir}/{ownerId}/{documentId}.pdf (ids only, no user input in paths). */
@Component
public class LocalFileStorage {

  private final Path root;

  public LocalFileStorage(@Value("${app.storage.dir}") String directory) {
    this.root = Path.of(directory);
  }

  public void save(UUID ownerId, UUID documentId, byte[] content) {
    try {
      Path target = resolve(ownerId, documentId);
      Files.createDirectories(target.getParent());
      Files.write(target, content);
    } catch (IOException e) {
      throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not store the file");
    }
  }

  public byte[] read(UUID ownerId, UUID documentId) {
    try {
      Path target = resolve(ownerId, documentId);
      return Files.exists(target) ? Files.readAllBytes(target) : new byte[0];
    } catch (IOException ignored) {
      return new byte[0];
    }
  }

  public void delete(UUID ownerId, UUID documentId) {
    try {
      Files.deleteIfExists(resolve(ownerId, documentId));
    } catch (IOException ignored) {
      // Best effort cleanup: the metadata was not stored, so nothing references this file.
    }
  }

  private Path resolve(UUID ownerId, UUID documentId) {
    return root.resolve(ownerId.toString()).resolve(documentId + ".pdf");
  }
}
