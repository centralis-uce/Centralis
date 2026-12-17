package com.centralis.api.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/** PostgreSQL connection pool, only created with the "postgres" profile. */
@Configuration
@Profile("postgres")
public class DataSourceConfig {

  @Bean(destroyMethod = "close")
  public HikariDataSource dataSource(
      @Value("${DB_URL}") String url,
      @Value("${DB_USER}") String user,
      @Value("${DB_PASSWORD}") String password) {
    HikariConfig config = new HikariConfig();
    config.setJdbcUrl(url);
    config.setUsername(user);
    config.setPassword(password);
    config.setMaximumPoolSize(5);
    return new HikariDataSource(config);
  }
}
