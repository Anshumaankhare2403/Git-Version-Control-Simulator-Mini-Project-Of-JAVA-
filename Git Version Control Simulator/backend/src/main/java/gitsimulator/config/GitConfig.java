package gitsimulator.config;

import gitsimulator.core.Repository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GitConfig {

    @Bean
    public Repository gitRepository() {
        return new Repository();
    }
}
